#!/bin/bash

# LLM Chat App - One-Click Deployment Script
# This script sets up and runs both backend and frontend

set -e

echo "🚀 Starting LLM Chat App deployment..."

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if UV is installed
if ! command -v uv &> /dev/null; then
    echo -e "${YELLOW}UV not found. Installing UV...${NC}"
    curl -LsSf https://astral.sh/uv/install.sh | sh
    export PATH="$HOME/.cargo/bin:$PATH"
fi

# Check if Bun is installed
if ! command -v bun &> /dev/null; then
    echo -e "${YELLOW}Bun not found. Installing Bun...${NC}"
    curl -fsSL https://bun.sh/install | bash
    export PATH="$HOME/.bun/bin:$PATH"
fi

# Get the directory of this script
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

# Backend setup
echo -e "${GREEN}Setting up backend...${NC}"
cd backend

# Install Python dependencies with UV
echo "Installing Python dependencies..."
# Install all dependencies from pyproject.toml (this creates/updates the venv)
uv pip install -e .
# Ensure email-validator is explicitly installed (required for EmailStr validation)
uv pip install "email-validator>=2.0.0"

# Verify email-validator is available before starting server
echo "Verifying dependencies..."
if ! uv run python -c "import email_validator; print('✓ email-validator OK')" 2>/dev/null; then
    echo "WARNING: email-validator check failed, reinstalling..."
    uv pip install --force-reinstall "email-validator>=2.0.0"
fi

# Initialize database
echo "Initializing database..."
uv run python -c "from app.core.database import init_db; init_db()"

# Start backend in background
echo -e "${GREEN}Starting backend server...${NC}"
uv run uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload &
BACKEND_PID=$!
echo "Backend PID: $BACKEND_PID"

# Wait for backend to be ready and verify it started successfully
echo "Waiting for backend to be ready..."
sleep 5
# Check if backend process is still running
if ! kill -0 $BACKEND_PID 2>/dev/null; then
    echo "ERROR: Backend server failed to start. Check the logs above."
    exit 1
fi
echo "✓ Backend server is running"

# Frontend setup
echo -e "${GREEN}Setting up frontend...${NC}"
cd ../frontend

# Install dependencies with Bun
echo "Installing frontend dependencies..."
bun install

# Start frontend
echo -e "${GREEN}Starting frontend server...${NC}"
echo ""
echo "=========================================="
echo "✅ Application is running!"
echo ""
echo "Frontend: http://localhost:5173"
echo "Backend API: http://localhost:8000"
echo "API Docs: http://localhost:8000/docs"
echo ""
echo "Press Ctrl+C to stop both servers"
echo "=========================================="
echo ""

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "Stopping servers..."
    kill $BACKEND_PID 2>/dev/null || true
    exit 0
}

trap cleanup SIGINT SIGTERM

# Start frontend (this will block)
bun run dev

