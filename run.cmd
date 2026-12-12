@echo off
cd /d "%~dp0"
where node >nul 2>&1 || (echo Install Node.js 22 or newer and restart this terminal. & exit /b 1)
if not exist ".venv\Scripts\python.exe" (
  where py >nul 2>&1
  if errorlevel 1 (python -m venv .venv) else (py -3 -m venv .venv)
)
if not exist ".venv\Scripts\python.exe" exit /b 1
.venv\Scripts\python.exe -m pip install -r backend\requirements.txt || exit /b 1
cd frontend
if not exist node_modules\.bin\next.cmd call npm.cmd ci
if not exist node_modules\.bin\next.cmd exit /b 1
cd ..\backend
start "CapyLingo API" ..\.venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8001
cd ..\frontend
set NEXT_PUBLIC_API_URL=http://127.0.0.1:8001
call npm.cmd run dev -- --port 3000
