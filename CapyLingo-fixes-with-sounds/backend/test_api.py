import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

import database
import seed
from main import app


@pytest.fixture
def client(tmp_path, monkeypatch):
    # Use a temporary database for testing.
    test_db = tmp_path / "test.db"

    engine = create_engine(
        f"sqlite:///{test_db.as_posix()}",
        connect_args={"check_same_thread": False}
    )

    session = sessionmaker(
        bind=engine,
        autoflush=False,
        autocommit=False
    )

    monkeypatch.setattr(database, "SessionLocal", session)
    monkeypatch.setattr(seed, "SessionLocal", session)
    monkeypatch.setattr(seed, "engine", engine)

    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        engine.dispose()


def test_profile(client):
    response = client.get("/api/profile")

    assert response.status_code == 200

    data = response.json()

    assert data["xp"] == 15
    assert data["hearts"] == 5
    assert data["completed_lessons"] == 1


def test_learning_path(client):
    response = client.get("/api/path")

    assert response.status_code == 200

    data = response.json()

    assert len(data["units"]) == 10
    assert data["units"][0]["skills"][0]["progress"] == 50


def test_locked_lesson(client):
    response = client.post("/api/lessons/3/start")

    assert response.status_code == 403


def test_complete_lesson(client):
    response = client.post("/api/lessons/2/start")

    assert response.status_code == 200

    attempt = response.json()

    answers = [
        "goodbye",
        ["muchas", "gracias"],
        {
            "hola": "hello",
            "adiós": "goodbye",
            "gracias": "thank you",
            "bienvenido": "welcome"
        },
        "s",
        "bienvenido"
    ]

    for answer in answers:

        response = client.post(
            f"/api/attempts/{attempt['attempt_id']}/answer",
            json={
                "exercise_id": attempt["exercise"]["id"],
                "answer": answer
            }
        )

        assert response.status_code == 200

        result = response.json()

        assert result["correct"] is True

        attempt = result["attempt"]

    assert attempt["status"] == "completed"
    assert attempt["xp_earned"] == 15

    profile = client.get("/api/profile").json()

    assert profile["xp"] == 30
    assert profile["completed_lessons"] == 2
    assert profile["daily_xp"] == 15
    assert profile["streak"] == 2

    # Verify next lesson is unlocked
    response = client.post("/api/lessons/3/start")

    assert response.status_code == 200


def test_heart_deduction(client):
    attempt = client.post(
        "/api/lessons/2/start"
    ).json()

    response = client.post(
        f"/api/attempts/{attempt['attempt_id']}/answer",
        json={
            "exercise_id": attempt["exercise"]["id"],
            "answer": "incorrect"
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert data["correct"] is False
    assert data["profile"]["hearts"] == 4


def test_out_of_hearts(client):
    attempt = client.post(
        "/api/lessons/2/start"
    ).json()

    for _ in range(5):
        response = client.post(
            f"/api/attempts/{attempt['attempt_id']}/answer",
            json={
                "exercise_id": attempt["exercise"]["id"],
                "answer": "incorrect"
            }
        )

        assert response.status_code == 200

        attempt = response.json()["attempt"]

    assert attempt["status"] == "failed"
    assert attempt["hearts"] == 0

    response = client.post("/api/hearts/refill")

    assert response.status_code == 200
    assert response.json()["profile"]["hearts"] == 5


def test_leaderboard(client):
    response = client.get("/api/leaderboard")

    assert response.status_code == 200

    users = response.json()

    assert len(users) == 5

    assert users[0]["xp"] >= users[1]["xp"]

def test_independent_unit_starts(client):
    units = client.get("/api/path").json()["units"]
    for unit in units:
        lessons = [lesson for skill in unit["skills"] for lesson in skill["lessons"]]
        remaining = [lesson for lesson in lessons if lesson["status"] != "completed"]
        assert remaining[0]["status"] == "available"
        assert all(item["status"] == "locked" for item in remaining[1:])
        response = client.post(f"/api/lessons/{remaining[0]['id']}/start")
        assert response.status_code == 200
        assert response.json()["exercise"]
        assert client.post(f"/api/lessons/{remaining[1]['id']}/start").status_code == 403


def test_language_paths(client):
    french = client.get("/api/path?language=fr").json()
    assert french["course"] == "French"
    assert len(french["units"]) == 2
    lesson = french["units"][0]["skills"][0]["lessons"][0]
    attempt = client.post(f"/api/lessons/{lesson['id']}/start").json()
    assert "bonjour" in attempt["exercise"]["question"]
    assert client.get("/api/path").json()["course"] == "Spanish"
    assert client.get("/api/path?language=unknown").status_code == 404


def test_reopen_lesson_starts_fresh(client):
    before = client.get("/api/profile").json()
    first = client.post("/api/lessons/1/start").json()
    result = client.post(f"/api/attempts/{first['attempt_id']}/answer", json={
        "exercise_id": first["exercise"]["id"], "answer": "incorrect"
    }).json()
    assert result["attempt"]["current_question"] == 1
    fresh = client.post("/api/lessons/1/start").json()
    assert fresh["current_question"] == 0
    assert fresh["attempt_id"] != first["attempt_id"]
    assert fresh["exercise"]["id"] == first["exercise"]["id"]
    after = client.get("/api/profile").json()
    assert after["completed_lessons"] == before["completed_lessons"]
    assert after["xp"] == before["xp"]
    assert after["hearts"] == before["hearts"] - 1
    assert client.get("/api/path").json()["units"][0]["skills"][0]["progress"] == 50
