from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import text
from pydantic import BaseModel

from database import get_db
from models import (
    User, Course, Unit, Skill, Lesson,
    UserProgress, LessonAttempt
)
from services import (
    get_learner,
    completed_lessons,
    available_lessons,
    get_exercises,
    serialize_exercise,
    check_answer,
    update_daily_activity,
    profile_data
)


router = APIRouter(prefix="/api")


class AnswerRequest(BaseModel):
    exercise_id: int
    answer: str | list[str] | dict[str, str]


# 1. LEARNER PROFILE

@router.get("/profile")
def get_profile(db: Session = Depends(get_db)):
    user = get_learner(db)
    return profile_data(db, user)


# 2. LEARNING PATH

@router.get("/path")
def get_learning_path(db: Session = Depends(get_db), language: str = "es"):
    user = get_learner(db)

    completed = completed_lessons(db, user.id)
    available = available_lessons(db, user.id)

    course = db.query(Course).filter_by(language_code=language).first()

    if not course:
        raise HTTPException(404, "Course not found")

    units = (
        db.query(Unit)
        .filter_by(course_id=course.id)
        .order_by(Unit.position)
        .all()
    )

    result = []

    for unit in units:
        skills = (
            db.query(Skill)
            .filter_by(unit_id=unit.id)
            .order_by(Skill.position)
            .all()
        )

        skill_list = []

        for skill in skills:
            lessons = (
                db.query(Lesson)
                .filter_by(skill_id=skill.id)
                .order_by(Lesson.position)
                .all()
            )

            lesson_list = []
            completed_count = 0

            for lesson in lessons:
                if lesson.id in completed:
                    status = "completed"
                    completed_count += 1

                elif lesson.id in available:
                    status = "available"

                else:
                    status = "locked"

                lesson_list.append({
                    "id": lesson.id,
                    "title": lesson.title,
                    "status": status,
                    "xp_reward": lesson.xp_reward
                })

            total = len(lessons)

            if completed_count == total:
                skill_status = "completed"

            elif any(
                lesson["status"] == "available"
                for lesson in lesson_list
            ):
                skill_status = "available"

            else:
                skill_status = "locked"

            skill_list.append({
                "id": skill.id,
                "title": skill.title,
                "status": skill_status,
                "completed": completed_count,
                "total_lessons": total,
                "progress": round(
                    completed_count / total * 100
                ) if total else 0,
                "lessons": lesson_list
            })

        result.append({
            "id": unit.id,
            "title": unit.title,
            "description": unit.description,
            "skills": skill_list
        })

    return {
        "course": course.name,
        "units": result
    }


# 3. LEADERBOARD

@router.get("/leaderboard")
def leaderboard(db: Session = Depends(get_db)):
    users = (
        db.query(User)
        .order_by(User.xp.desc(), User.id)
        .all()
    )

    return [
        {
            "rank": index + 1,
            "username": user.username,
            "xp": user.xp,
            "is_current_user": user.username == "Rashi"
        }
        for index, user in enumerate(users)
    ]


# HELPER FUNCTION FOR LESSON STATE

def attempt_state(db, attempt, user):
    exercises = get_exercises(
        db, attempt.lesson_id
    )

    question = None

    if (
        attempt.status == "in_progress"
        and attempt.current_question < len(exercises)
    ):
        question = serialize_exercise(
            exercises[attempt.current_question]
        )

    return {
        "attempt_id": attempt.id,
        "lesson_id": attempt.lesson_id,
        "status": attempt.status,
        "current_question": attempt.current_question,
        "total_questions": len(exercises),
        "correct_count": attempt.correct_count,
        "wrong_count": attempt.wrong_count,
        "hearts": user.hearts,
        "xp_earned": attempt.xp_earned,
        "exercise": question
    }


# 4. START OR RESUME LESSON

@router.post("/lessons/{lesson_id}/start")
def start_lesson(
    lesson_id: int,
    db: Session = Depends(get_db)
):
    db.execute(text("BEGIN IMMEDIATE"))

    user = get_learner(db)

    lesson = db.get(Lesson, lesson_id)

    if not lesson:
        raise HTTPException(404, "Lesson not found")

    if lesson_id not in available_lessons(
        db, user.id
    ):
        raise HTTPException(403, "Lesson is locked")

    if user.hearts <= 0:
        raise HTTPException(400, "Out of hearts")

    if not get_exercises(db, lesson_id):
        raise HTTPException(400, "No exercises available")

    # The demo uses a shared learner: opening a lesson starts at question one.
    # Retire unfinished attempts without touching completed lessons or rewards.
    db.query(LessonAttempt).filter_by(
        user_id=user.id, lesson_id=lesson_id, status="in_progress"
    ).update({LessonAttempt.status: "abandoned"}, synchronize_session=False)

    attempt = LessonAttempt(
        user_id=user.id, lesson_id=lesson_id, status="in_progress"
    )
    db.add(attempt)

    db.commit()
    db.refresh(attempt)

    return attempt_state(db, attempt, user)


# 5. CHECK ANSWER

@router.post("/attempts/{attempt_id}/answer")
def submit_answer(
    attempt_id: int,
    data: AnswerRequest,
    db: Session = Depends(get_db)
):
    db.execute(text("BEGIN IMMEDIATE"))

    user = get_learner(db)

    attempt = db.get(
        LessonAttempt, attempt_id
    )

    if not attempt or attempt.user_id != user.id:
        raise HTTPException(404, "Attempt not found")

    if attempt.status != "in_progress":
        raise HTTPException(
            400, "Lesson attempt has ended"
        )

    if user.hearts <= 0:
        raise HTTPException(400, "Out of hearts")

    exercises = get_exercises(
        db, attempt.lesson_id
    )

    if attempt.current_question >= len(exercises):
        raise HTTPException(400, "No questions remaining")

    exercise = exercises[
        attempt.current_question
    ]

    if data.exercise_id != exercise.id:
        raise HTTPException(
            409, "This question is no longer active"
        )

    correct = check_answer(
        data.answer,
        exercise.correct_answer
    )

    if correct:
        attempt.correct_count += 1

    else:
        attempt.wrong_count += 1
        user.hearts = max(0, user.hearts - 1)

    attempt.current_question += 1

    # Fail if no hearts remain
    if user.hearts == 0:
        attempt.status = "failed"

    # Complete if all questions are answered
    elif attempt.current_question == len(exercises):
        attempt.status = "completed"

        lesson = db.get(
            Lesson, attempt.lesson_id
        )

        reward = lesson.xp_reward

        attempt.xp_earned = reward
        user.xp += reward

        existing_progress = (
            db.query(UserProgress)
            .filter_by(
                user_id=user.id,
                lesson_id=lesson.id
            )
            .first()
        )

        if not existing_progress:
            db.add(UserProgress(
                user_id=user.id,
                lesson_id=lesson.id
            ))

        update_daily_activity(
            db, user, reward
        )

    db.commit()

    return {
        "correct": correct,
        "correct_answer": exercise.correct_answer,
        "message": (
            "Excellent work!"
            if correct
            else "Not quite. Keep learning!"
        ),
        "attempt": attempt_state(db, attempt, user),
        "profile": profile_data(db, user)
    }


# 6. REFILL HEARTS

@router.post("/hearts/refill")
def refill_hearts(db: Session = Depends(get_db)):
    db.execute(text("BEGIN IMMEDIATE"))

    user = get_learner(db)

    user.hearts = 5

    db.commit()

    return {
        "message": "Your hearts have been restored!",
        "profile": profile_data(db, user)
    }