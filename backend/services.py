from datetime import date, timedelta
import unicodedata
from models import (
    User, Unit, Skill, Lesson,
    Exercise, UserProgress, DailyActivity, LessonAttempt
)
from fastapi import HTTPException


def get_learner(db):
    user = db.query(User).filter(
        User.username == "Rashi"
    ).first()

    if not user:
        raise HTTPException(404, "Learner not found")

    return user


def ordered_lessons(db):
    return (
        db.query(Lesson.id, Skill.unit_id)
        .join(Skill, Lesson.skill_id == Skill.id)
        .join(Unit, Skill.unit_id == Unit.id)
        .order_by(
            Unit.position,
            Skill.position,
            Lesson.position
        )
        .all()
    )


def completed_lessons(db, user_id):
    return {
        progress.lesson_id
        for progress in db.query(UserProgress)
        .filter_by(user_id=user_id).all()
    }


def available_lessons(db, user_id):
    completed = completed_lessons(db, user_id)
    available = set(completed)

    # Every unit has its own progression. Completed lessons stay replayable.
    started_units = set()
    for lesson_id, unit_id in ordered_lessons(db):
        if unit_id not in started_units and lesson_id not in completed:
            available.add(lesson_id)
            started_units.add(unit_id)

    return available


def get_exercises(db, lesson_id):
    return (
        db.query(Exercise)
        .filter_by(lesson_id=lesson_id)
        .order_by(Exercise.position)
        .all()
    )


def serialize_exercise(exercise):
    return {
        "id": exercise.id,
        "type": exercise.exercise_type,
        "question": exercise.question,
        "options": exercise.options
    }


def normalize(value):
    value = " ".join(value.strip().lower().split())

    return "".join(
        char
        for char in unicodedata.normalize("NFD", value)
        if unicodedata.category(char) != "Mn"
    )


def check_answer(answer, correct):
    if isinstance(correct, str):
        return (
            isinstance(answer, str)
            and normalize(answer) == normalize(correct)
        )

    if isinstance(correct, list):
        return (
            isinstance(answer, list)
            and [normalize(x) for x in answer]
            == [normalize(x) for x in correct]
        )

    if isinstance(correct, dict):
        return (
            isinstance(answer, dict)
            and answer == correct
        )

    return False


def update_daily_activity(db, user, xp):
    today = date.today()
    yesterday = today - timedelta(days=1)

    if user.last_activity == yesterday:
        user.streak += 1

    elif user.last_activity != today:
        user.streak = 1

    user.last_activity = today

    activity = db.query(DailyActivity).filter_by(
        user_id=user.id,
        activity_date=today
    ).first()

    if activity:
        activity.xp_earned += xp

    else:
        db.add(DailyActivity(
            user_id=user.id,
            activity_date=today,
            xp_earned=xp
        ))


def profile_data(db, user):
    today = date.today()

    activity = db.query(DailyActivity).filter_by(
        user_id=user.id,
        activity_date=today
    ).first()

    completed = len(completed_lessons(db, user.id))

    streak = user.streak if (
        user.last_activity in [
            today,
            today - timedelta(days=1)
        ]
    ) else 0

    perfect = db.query(LessonAttempt).filter_by(
        user_id=user.id, status="completed", wrong_count=0
    ).count()
    days = db.query(DailyActivity).filter_by(user_id=user.id).filter(
        DailyActivity.xp_earned >= user.daily_goal
    ).count()
    achievements = [name for name, value, target in [
        ("Perfect Run", perfect, 3), ("Goal Getter", days, 5),
        ("Trailblazer", completed, 20), ("XP Legend", user.xp, 500)
    ] if value >= target]

    if completed >= 1:
        achievements.append("First Steps")

    if completed >= 5:
        achievements.append("Language Explorer")

    if user.xp >= 100:
        achievements.append("XP Champion")

    if streak >= 3:
        achievements.append("On Fire")

    return {
        "id": user.id,
        "username": user.username,
        "xp": user.xp,
        "streak": streak,
        "hearts": user.hearts,
        "gems": user.gems,
        "daily_goal": user.daily_goal,
        "daily_xp": activity.xp_earned if activity else 0,
        "completed_lessons": completed,
        "perfect_lessons": perfect,
        "goal_days": days,
        "achievements": achievements
    }