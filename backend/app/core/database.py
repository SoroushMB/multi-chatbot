from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from app.core.config import settings
import os

# Create database directory if it doesn't exist
db_path = settings.database_url.replace("sqlite:///", "")
db_dir = os.path.dirname(db_path) if os.path.dirname(db_path) else "."
if db_dir and db_dir != ".":
    os.makedirs(db_dir, exist_ok=True)

engine = create_engine(
    settings.database_url,
    connect_args={"check_same_thread": False},
    echo=False
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """Initialize database with schema"""
    from app.core.config import settings
    import sqlite3
    
    db_path = settings.database_url.replace("sqlite:///", "")
    db_dir = os.path.dirname(db_path) if os.path.dirname(db_path) else "."
    if db_dir:
        os.makedirs(db_dir, exist_ok=True)
    
    if not os.path.exists(db_path):
        # Read and execute SQL schema
        current_dir = os.path.dirname(os.path.abspath(__file__))
        schema_path = os.path.join(current_dir, "../../database/schema.sql")
        schema_path = os.path.normpath(schema_path)
        
        if not os.path.exists(schema_path):
            # Try alternative path (when running from project root)
            schema_path = os.path.join(os.getcwd(), "backend", "database", "schema.sql")
        
        if not os.path.exists(schema_path):
            # Try from backend directory
            backend_dir = os.path.dirname(current_dir)
            schema_path = os.path.join(backend_dir, "database", "schema.sql")
        
        if os.path.exists(schema_path):
            with open(schema_path, "r") as f:
                schema_sql = f.read()
            
            conn = sqlite3.connect(db_path)
            cursor = conn.cursor()
            cursor.executescript(schema_sql)
            conn.commit()
            conn.close()
            print(f"Database initialized at {db_path}")
        else:
            print(f"Warning: Schema file not found. Tried: {schema_path}")
            print("Creating database with basic schema...")
            # Create basic schema if file not found
            conn = sqlite3.connect(db_path)
            cursor = conn.cursor()
            # Basic schema creation
            cursor.executescript("""
                CREATE TABLE IF NOT EXISTS users (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    username TEXT UNIQUE NOT NULL,
                    email TEXT UNIQUE NOT NULL,
                    hashed_password TEXT NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
                CREATE TABLE IF NOT EXISTS api_keys (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    provider TEXT NOT NULL CHECK(provider IN ('ollama', 'claude', 'openai', 'openrouter', 'gemini')),
                    api_key TEXT NOT NULL,
                    base_url TEXT,
                    model_name TEXT,
                    created_by INTEGER,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
                );
                CREATE TABLE IF NOT EXISTS chats (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    user_id INTEGER NOT NULL,
                    provider TEXT NOT NULL,
                    model_name TEXT NOT NULL,
                    question TEXT NOT NULL,
                    answer TEXT NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
                );
                CREATE INDEX IF NOT EXISTS idx_chats_user_id ON chats(user_id);
                CREATE INDEX IF NOT EXISTS idx_chats_created_at ON chats(created_at);
                CREATE INDEX IF NOT EXISTS idx_api_keys_provider ON api_keys(provider);
            """)
            conn.commit()
            conn.close()
            print(f"Database created with basic schema at {db_path}")

