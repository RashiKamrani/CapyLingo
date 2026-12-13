from datetime import date, timedelta
from database import SessionLocal, Base, engine
from models import (
    User, Course, Unit, Skill, Lesson,
    Exercise, UserProgress, DailyActivity, LessonAttempt
)
import random


COURSE_CONTENT = [
    {
        "title": "Unit 1",
        "description": "Learn the basics",
        "skills": [
            {
                "title": "Greetings",
                "words": {
                    "hola": "hello",
                    "adiós": "goodbye",
                    "gracias": "thank you",
                    "bienvenido": "welcome"
                },
                "phrases": [
                    "hola amigo",
                    "muchas gracias"
                ]
            },
            {
                "title": "Introductions",
                "words": {
                    "nombre": "name",
                    "amigo": "friend",
                    "mujer": "woman",
                    "hombre": "man"
                },
                "phrases": [
                    "soy una mujer",
                    "él es mi amigo"
                ]
            }
        ]
    },
    {
        "title": "Unit 2",
        "description": "Talk about everyday life",
        "skills": [
            {
                "title": "Food and Drinks",
                "words": {
                    "agua": "water",
                    "pan": "bread",
                    "leche": "milk",
                    "manzana": "apple"
                },
                "phrases": [
                    "yo bebo agua",
                    "yo como pan"
                ]
            },
            {
                "title": "Family",
                "words": {
                    "madre": "mother",
                    "padre": "father",
                    "hermano": "brother",
                    "hermana": "sister"
                },
                "phrases": [
                    "ella es mi madre",
                    "él es mi padre"
                ]
            }
        ]
    },
    {
        "title": "Unit 3",
        "description": "Explore the world",
        "skills": [
            {
                "title": "Animals",
                "words": {
                    "perro": "dog",
                    "gato": "cat",
                    "pájaro": "bird",
                    "caballo": "horse"
                },
                "phrases": [
                    "yo tengo un perro",
                    "el gato es pequeño"
                ]
            },
            {
                "title": "Travel",
                "words": {
                    "tren": "train",
                    "avión": "airplane",
                    "hotel": "hotel",
                    "playa": "beach"
                },
                "phrases": [
                    "yo voy al hotel",
                    "el tren es rápido"
                ]
            }
        ]
    }
]


TRANSLATIONS = {
    "hola amigo": "hello friend",
    "muchas gracias": "thank you very much",
    "soy una mujer": "I am a woman",
    "él es mi amigo": "he is my friend",
    "yo bebo agua": "I drink water",
    "yo como pan": "I eat bread",
    "ella es mi madre": "she is my mother",
    "él es mi padre": "he is my father",
    "yo tengo un perro": "I have a dog",
    "el gato es pequeño": "the cat is small",
    "yo voy al hotel": "I go to the hotel",
    "el tren es rápido": "the train is fast"
}


COURSE_CONTENT.extend([
    {
        "title": "Unit 4",
        "description": "Describe people",
        "skills": [
            {
                "title": "Personality",
                "words": {
                    "amable": "kind",
                    "serio": "serious",
                    "feliz": "happy",
                    "tranquilo": "calm"
                },
                "phrases": [
                    "ella es amable",
                    "él es serio"
                ]
            },
            {
                "title": "Appearance",
                "words": {
                    "alto": "tall",
                    "bajo": "short",
                    "joven": "young",
                    "fuerte": "strong"
                },
                "phrases": [
                    "mi hermano es alto",
                    "el niño es bajo"
                ]
            }
        ]
    },
    {
        "title": "Unit 5",
        "description": "Describe what you want to buy",
        "skills": [
            {
                "title": "Clothing",
                "words": {
                    "camisa": "shirt",
                    "vestido": "dress",
                    "zapatos": "shoes",
                    "falda": "skirt"
                },
                "phrases": [
                    "quiero una camisa",
                    "compro un vestido"
                ]
            },
            {
                "title": "Prices",
                "words": {
                    "caro": "expensive",
                    "barato": "cheap",
                    "dinero": "money",
                    "precio": "price"
                },
                "phrases": [
                    "el vestido es caro",
                    "el libro es barato"
                ]
            }
        ]
    },
    {
        "title": "Unit 6",
        "description": "Talk about languages",
        "skills": [
            {
                "title": "Languages",
                "words": {
                    "español": "Spanish",
                    "inglés": "English",
                    "francés": "French",
                    "italiano": "Italian"
                },
                "phrases": [
                    "hablo español",
                    "ella habla inglés"
                ]
            },
            {
                "title": "Study",
                "words": {
                    "leo": "I read",
                    "escribo": "I write",
                    "libro": "book",
                    "carta": "letter"
                },
                "phrases": [
                    "leo un libro",
                    "escribo una carta"
                ]
            }
        ]
    },
    {
        "title": "Unit 7",
        "description": "Ask where your belongings are",
        "skills": [
            {
                "title": "Belongings",
                "words": {
                    "bolso": "bag",
                    "teléfono": "phone",
                    "llave": "key",
                    "reloj": "watch"
                },
                "phrases": [
                    "dónde está mi bolso",
                    "dónde está mi teléfono"
                ]
            },
            {
                "title": "Places",
                "words": {
                    "mesa": "table",
                    "silla": "chair",
                    "cama": "bed",
                    "puerta": "door"
                },
                "phrases": [
                    "la llave está en la mesa",
                    "el bolso está en la silla"
                ]
            }
        ]
    },
    {
        "title": "Unit 8",
        "description": "Invite a friend over",
        "skills": [
            {
                "title": "Invitations",
                "words": {
                    "casa": "house",
                    "fiesta": "party",
                    "amigo": "friend",
                    "cena": "dinner"
                },
                "phrases": [
                    "ven a mi casa",
                    "ven a la fiesta"
                ]
            },
            {
                "title": "Plans",
                "words": {
                    "hoy": "today",
                    "mañana": "tomorrow",
                    "tarde": "afternoon",
                    "noche": "night"
                },
                "phrases": [
                    "comemos hoy",
                    "bailamos mañana"
                ]
            }
        ]
    },
    {
        "title": "Unit 9",
        "description": "Greet guests",
        "skills": [
            {
                "title": "At the door",
                "words": {
                    "pasa": "come in",
                    "bienvenida": "welcome",
                    "gracias": "thanks",
                    "hola": "hello"
                },
                "phrases": [
                    "pasa por favor",
                    "bienvenida a casa"
                ]
            },
            {
                "title": "Refreshments",
                "words": {
                    "café": "coffee",
                    "té": "tea",
                    "leche": "milk",
                    "azúcar": "sugar"
                },
                "phrases": [
                    "quieres café",
                    "quieres té"
                ]
            }
        ]
    },
    {
        "title": "Unit 10",
        "description": "Talk about your neighbors",
        "skills": [
            {
                "title": "Neighbors",
                "words": {
                    "vecino": "male neighbor",
                    "vecina": "female neighbor",
                    "barrio": "neighborhood",
                    "calle": "street"
                },
                "phrases": [
                    "mi vecino es amable",
                    "mi vecina es joven"
                ]
            },
            {
                "title": "Around town",
                "words": {
                    "parque": "park",
                    "tienda": "shop",
                    "escuela": "school",
                    "plaza": "square"
                },
                "phrases": [
                    "vivo cerca del parque",
                    "vivo cerca de la tienda"
                ]
            }
        ]
    }
])
TRANSLATIONS.update({
    "ella es amable": "she is kind",
    "él es serio": "he is serious",
    "mi hermano es alto": "my brother is tall",
    "el niño es bajo": "the boy is short",
    "quiero una camisa": "I want a shirt",
    "compro un vestido": "I buy a dress",
    "el vestido es caro": "the dress is expensive",
    "el libro es barato": "the book is cheap",
    "hablo español": "I speak Spanish",
    "ella habla inglés": "she speaks English",
    "leo un libro": "I read a book",
    "escribo una carta": "I write a letter",
    "dónde está mi bolso": "where is my bag",
    "dónde está mi teléfono": "where is my phone",
    "la llave está en la mesa": "the key is on the table",
    "el bolso está en la silla": "the bag is on the chair",
    "ven a mi casa": "come to my house",
    "ven a la fiesta": "come to the party",
    "comemos hoy": "we eat today",
    "bailamos mañana": "we dance tomorrow",
    "pasa por favor": "come in please",
    "bienvenida a casa": "welcome home",
    "quieres café": "do you want coffee",
    "quieres té": "do you want tea",
    "mi vecino es amable": "my male neighbor is kind",
    "mi vecina es joven": "my female neighbor is young",
    "vivo cerca del parque": "I live near the park",
    "vivo cerca de la tienda": "I live near the shop"
})


def shuffled(items):
    result = list(items)
    random.shuffle(result)
    return result


FRENCH_CONTENT = [
    {"title": "Unit 1", "description": "Meet someone new", "skills": [
        {"title": "Greetings", "words": {"bonjour":"hello","merci":"thank you","salut":"hi","bienvenue":"welcome"},
         "phrases":["bonjour mon ami","merci beaucoup"]},
        {"title": "Introductions", "words":{"ami":"friend","homme":"man","femme":"woman","enfant":"child"},
         "phrases":["je suis une femme","il est mon ami"]}]},
    {"title":"Unit 2", "description":"Order at a café", "skills":[
        {"title":"At the café", "words":{"eau":"water","pain":"bread","lait":"milk","pomme":"apple"},
         "phrases":["je bois de l'eau","je mange du pain"]},
        {"title":"Drinks", "words":{"café":"coffee","thé":"tea","sucre":"sugar","jus":"juice"},
         "phrases":["je voudrais un café","je bois du thé"]}]},
]
TRANSLATIONS.update({
    "bonjour mon ami":"hello my friend", "merci beaucoup":"thank you very much",
    "je suis une femme":"I am a woman", "il est mon ami":"he is my friend",
    "je bois de l'eau":"I drink water", "je mange du pain":"I eat bread",
    "je voudrais un café":"I would like a coffee", "je bois du thé":"I drink tea"
})


def seed_french(db):
    french = db.query(Course).filter_by(language_code="fr").first()
    if not french:
        french = Course(name="French", language_code="fr")
        db.add(french)
        db.flush()
    add_missing_units(db, french)


def create_exercises(db, lesson, words, phrase, index, language):
    spanish = list(words.keys())
    english = list(words.values())

    word = spanish[index]
    meaning = words[word]

    phrase_words = phrase.split()

    exercises = [
        Exercise(
            lesson_id=lesson.id,
            exercise_type="multiple_choice",
            question=f"What does '{word}' mean?",
            options=shuffled(english),
            correct_answer=meaning,
            position=1
        ),

        Exercise(
            lesson_id=lesson.id,
            exercise_type="word_bank",
            question=f"Translate: {TRANSLATIONS[phrase]}",
            options=shuffled(
                phrase_words + (["très", "non"] if language == "French" else ["muy", "no"])
            ),
            correct_answer=phrase_words,
            position=2
        ),

        Exercise(
            lesson_id=lesson.id,
            exercise_type="match_pairs",
            question=f"Match the {language} and English words",
            options={
                "left": shuffled(spanish),
                "right": shuffled(english)
            },
            correct_answer=words,
            position=3
        ),

        Exercise(
            lesson_id=lesson.id,
            exercise_type="fill_blank",
            question=f"Complete the {language} word: {word[:-1]}___ ({meaning})",
            options=None,
            correct_answer=word[-1],
            position=4
        ),

        Exercise(
            lesson_id=lesson.id,
            exercise_type="type_answer",
            question=f"Type the {language} word for '{english[index + 2]}'",
            options=None,
            correct_answer=spanish[index + 2],
            position=5
        )
    ]

    db.add_all(exercises)


def add_missing_units(db, course):
    existing = {row.position for row in db.query(Unit).filter_by(course_id=course.id)}
    first_lesson_id = None

    for unit_index, unit_data in enumerate(
        FRENCH_CONTENT if course.language_code == "fr" else COURSE_CONTENT, start=1
    ):
        if unit_index in existing:
            continue
        unit = Unit(
            course_id=course.id,
            title=unit_data["title"],
            description=unit_data["description"],
            position=unit_index
        )

        db.add(unit)
        db.flush()

        for skill_index, skill_data in enumerate(
            unit_data["skills"], start=1
        ):
            skill = Skill(
                unit_id=unit.id,
                title=skill_data["title"],
                position=skill_index
            )

            db.add(skill)
            db.flush()

            for lesson_index in range(2):
                lesson = Lesson(
                    skill_id=skill.id,
                    title=f"{skill.title} - Lesson {lesson_index + 1}",
                    position=lesson_index + 1,
                    xp_reward=15
                )

                db.add(lesson)
                db.flush()

                if first_lesson_id is None:
                    first_lesson_id = lesson.id

                create_exercises(
                    db,
                    lesson,
                    skill_data["words"],
                    skill_data["phrases"][lesson_index],
                    lesson_index, course.name
                )

    return first_lesson_id


def seed_database():
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()

    try:
        existing_course = db.query(Course).filter_by(language_code="es").first()
        if existing_course:
            add_missing_units(db, existing_course)
            seed_french(db)
            # Clear stale demo sessions without changing completed progress.
            learner = db.query(User).filter_by(username="Rashi").first()
            if learner:
                db.query(LessonAttempt).filter_by(user_id=learner.id, status="in_progress").delete(synchronize_session=False)
            db.commit()
            return

        learner = User(
            username="Rashi",
            xp=15,
            streak=1,
            hearts=5,
            gems=150,
            daily_goal=30,
            last_activity=date.today() - timedelta(days=1)
        )

        db.add(learner)
        db.flush()

        db.add_all([
            User(username="Alex", xp=240, streak=7),
            User(username="Emma", xp=180, streak=5),
            User(username="Noah", xp=120, streak=3),
            User(username="Sofia", xp=90, streak=2)
        ])

        course = Course(
            name="Spanish",
            language_code="es"
        )

        db.add(course)
        db.flush()

        first_lesson_id = add_missing_units(db, course)
        seed_french(db)

        db.add(
            UserProgress(
                user_id=learner.id,
                lesson_id=first_lesson_id
            )
        )

        db.add(
            DailyActivity(
                user_id=learner.id,
                activity_date=date.today() - timedelta(days=1),
                xp_earned=15
            )
        )

        db.commit()
        print("Database seeded successfully!")

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    seed_database()