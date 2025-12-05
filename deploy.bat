@echo off
REM LLM Chat App - One-Click Deployment Script for Windows

echo 🚀 Starting LLM Chat App deployment...

REM Check if UV is installed
where uv >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo UV not found. Please install UV from https://github.com/astral-sh/uv
    echo Or run: powershell -c "irm https://astral.sh/uv/install.ps1 | iex"
    pause
    exit /b 1
)

REM Check if Bun is installed
where bun >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Bun not found. Installing Bun...
    powershell -c "irm bun.sh/install.ps1 | iex"
)

REM Get the directory of this script
cd /d "%~dp0"

REM Backend setup
echo Setting up backend...
cd backend

REM Install Python dependencies with UV
echo Installing Python dependencies...
uv pip install -e .

REM Initialize database
echo Initializing database...
python -c "from app.core.database import init_db; init_db()"

REM Start backend in background
echo Starting backend server...
start "Backend Server" cmd /k "uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"

REM Wait for backend to be ready
timeout /t 3 /nobreak >nul

REM Frontend setup
echo Setting up frontend...
cd ..\frontend

REM Install dependencies with Bun
echo Installing frontend dependencies...
bun install

REM Start frontend
echo Starting frontend server...
echo.
echo ==========================================
echo ✅ Application is running!
echo.
echo Frontend: http://localhost:5173
echo Backend API: http://localhost:8000
echo API Docs: http://localhost:8000/docs
echo.
echo Close this window to stop the frontend server
echo ==========================================
echo.

bun run dev

