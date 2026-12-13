# CapyLingo

CapyLingo is a Duolingo-inspired language learning app built for the SDE Fullstack Assignment. Learners choose Spanish or French, follow a path of short lessons, and earn XP toward a daily goal. A capybara mascot accompanies them through the course.

[Source code](https://github.com/RashiKamrani/CapyLingo) · [Backend health](https://capylingo-1.onrender.com/) · [Interactive API docs](https://capylingo-1.onrender.com/docs)

**Web demo** — Public frontend URL pending. Run the app locally using the instructions below.

## Try a lesson

1. Open **Learn** as the seeded learner, Rashi. No sign-in is required.
2. Pick an available lesson. Each unit has its own starting point, so you can jump ahead to another unit. Within a unit, finish the current lesson to unlock the next one.
3. Answer five exercises using multiple choice, word-bank translation, matching pairs, fill-in-the-blank and typed responses. Check the feedback after each answer.
4. Finish with at least one heart to earn XP. Return to the path, refresh the page and check the updated progress, daily goal and leaderboard.
5. Try a timed Word Sprint or Marathon, review achievement badges on the profile, or switch between light and dark mode.

## Local setup

Use Git, Node.js 22 LTS with npm, and Python 3.14 with pip. SQLite runs locally without a separate database service. The commands below use Windows PowerShell.

```powershell
git clone https://github.com/RashiKamrani/CapyLingo.git
cd CapyLingo
```

If you already have the project, open its root folder instead. Start each terminal in the directory containing both `backend/` and `frontend/`.

### Terminal 1 — FastAPI

```powershell
cd backend
py -3.14 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn main:app --reload --port 8001
```

On macOS or Linux, create the environment with `python3.14 -m venv .venv` and use `./.venv/bin/python` in place of `.\.venv\Scripts\python.exe`.

FastAPI runs the seed routine on startup. The default database is `backend/duolingo.db`. To try a fresh database without overwriting existing progress, set `$env:DATABASE_URL = "sqlite:///demo.db"` before starting Uvicorn from `backend/`.

Check [API health](http://127.0.0.1:8001/) and [Swagger UI](http://127.0.0.1:8001/docs).

### Terminal 2 — Next.js

```powershell
cd frontend
npm ci
$env:NEXT_PUBLIC_API_URL = "http://127.0.0.1:8001"
npm run dev
```

Open [localhost:3000](http://localhost:3000). For a persistent configuration, put `NEXT_PUBLIC_API_URL=http://127.0.0.1:8001` in `frontend/.env.local` and restart Next.js. The API allows localhost and 127.0.0.1 on port 3000 by default.

## Architecture

| Layer | Technology and responsibility |
| --- | --- |
| Web client | Next.js App Router, React, TypeScript, CSS and Lucide icons. `frontend/app/` contains the learning path and lesson pages. |
| UI components | `frontend/components/` contains exercise inputs, course tools, profile panels, achievement artwork and timed practice. |
| Client utilities | `frontend/lib/` handles API requests, response types and audio helpers. |
| HTTP API | FastAPI, Pydantic and Uvicorn. `backend/main.py` configures startup and CORS. `routes.py` validates requests and manages lesson attempts. |
| Learning rules | `backend/services.py` computes lesson availability, checks answers and updates daily activity. |
| Storage | SQLAlchemy and SQLite. `database.py` configures sessions and foreign keys, `models.py` defines tables and `seed.py` supplies course content and sample learners. |

### Lesson and reward rules

- The server returns the current exercise without its solution. It compares the submitted exercise ID with the active question before grading. A stale submission receives HTTP 409.
- Text comparisons ignore case, extra whitespace and accents. Word-bank order matters.
- A wrong answer costs one heart. Reaching zero ends the attempt immediately, even on the final question. A mock refill restores five hearts.
- Opening a lesson starts a fresh attempt at question one for the shared demo learner; unfinished attempts are cleared on backend startup. Completed lesson records and earned rewards are preserved.
- Completed lesson checkmarks remain inside a ring showing overall skill completion.
- A completed attempt awards the lesson's XP reward. Replays earn XP again, while the learner keeps a single completion record for that lesson.
- The server uses its calendar date for streaks. Completing another lesson on the same day adds XP without increasing the streak. Activity on the next day extends it. After a missed day, the next completion starts a new streak at one.

## Database schema

The sample database contains **2 courses, 12 units, 24 skills, 48 lessons and 240 exercises**. Each table has an integer `id` primary key. The content hierarchy uses `position` to order items within their parent.

| Table | Key fields and relationships |
| --- | --- |
| `courses` | `name`, `language_code` (`es` or `fr`) |
| `units` | `course_id → courses.id`, title, description, position |
| `skills` | `unit_id → units.id`, title, position |
| `lessons` | `skill_id → skills.id`, title, position, XP reward |
| `exercises` | `lesson_id → lessons.id`, exercise type, question, options, correct answer, position |
| `users` | Username, XP, streak, hearts, gems, daily goal and last activity date |
| `lesson_attempts` | `user_id → users.id`, `lesson_id → lessons.id`, question index, correct and wrong counts, status, XP earned |
| `user_progress` | `user_id → users.id`, `lesson_id → lessons.id`, completion timestamp |
| `daily_activity` | `user_id → users.id`, activity date and XP earned that day |

Separating attempts from completions lets a learner retry a failed lesson or replay a completed one without inflating the number of lessons finished. Daily activity records provide the daily goal total independently of lifetime XP.

## API overview

All endpoints use JSON. Use the IDs returned by the path and attempt responses.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/` | Check service status |
| GET | `/api/profile` | Read learner stats, hearts, daily XP and completion count |
| GET | `/api/path?language=es` | Load the Spanish path and availability. Use `fr` for French. |
| GET | `/api/leaderboard` | Read learner rankings |
| POST | `/api/lessons/{lesson_id}/start` | Start an available lesson and obtain its attempt state |
| POST | `/api/attempts/{attempt_id}/answer` | Grade the active exercise and return feedback, updated attempt and profile |
| POST | `/api/hearts/refill` | Restore five hearts |

Example answer body for a typed exercise

```json
{
  "exercise_id": 17,
  "answer": "hola"
}
```

Replace the example ID with the active exercise ID. The answer can also be an ordered array of words or an object mapping each matching prompt to its partner.

## Verification

Run the API suite from `backend/` using the virtual environment created above.

```powershell
.\.venv\Scripts\python.exe -m pytest -q
```

The nine tests use temporary SQLite databases. They cover profile data, the learning path, locked lessons, completion, heart loss, failure at zero hearts, leaderboard results, independent unit starts and language selection.

Run the frontend checks from `frontend/`.

```powershell
npm run lint
npm run build
```

For a manual mobile check, open the app in a narrow viewport, switch themes, start a lesson and verify that the answer controls and feedback remain reachable. Refresh after completion to confirm the updated XP.

## Deployment

| Setting | Render API | Vercel web client |
| --- | --- | --- |
| Root directory | `backend` | `frontend` |
| Runtime | Python | Next.js |
| Build | `pip install -r requirements.txt` | `npm run build` |
| Start | `uvicorn main:app --host 0.0.0.0 --port $PORT` | Managed by Vercel |
| Environment | `FRONTEND_URL` set to the exact deployed frontend origin | `NEXT_PUBLIC_API_URL=https://capylingo-1.onrender.com` |

Set the API URL before building the frontend. After Vercel assigns the production domain, set `FRONTEND_URL` on Render to the HTTPS origin without a trailing slash and redeploy the API. If the API URL changes, rebuild the frontend.

## Assumptions and limitations

- All visitors share the seeded Rashi account. Progress is keyed by user in SQLite, but the demo has no separate login sessions. Other learners populate the leaderboard.
- Spanish and French have seeded lessons. Other course cards are previews. Gems and purchases are simulated.
- Theme preferences and timed challenge records use browser local storage. They do not sync across devices.
- SQLite retains progress while its database file survives. On an ephemeral host, a restart or redeployment can reset progress. For durable hosting, mount persistent storage and set `DATABASE_URL` to a SQLite file on that volume.
