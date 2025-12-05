# Backend - LLM Chat API

FastAPI backend for the LLM Chat application.

## Setup

1. Install UV (if not already installed):
```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
```

2. Install dependencies:
```bash
uv pip install -e .
```

3. Initialize database:
```bash
python -c "from app.core.database import init_db; init_db()"
```

4. Run the server:
```bash
uvicorn app.main:app --reload
```

The API will be available at http://localhost:8000
API documentation at http://localhost:8000/docs

## Database

The database is SQLite and will be created automatically on first run.
Schema is defined in `database/schema.sql`.

## Environment Variables

Create a `.env` file (optional):
```env
DATABASE_URL=sqlite:///./llm_chat.db
SECRET_KEY=your-secret-key
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

