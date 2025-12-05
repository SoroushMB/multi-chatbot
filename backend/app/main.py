from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import init_db
from app.routers import auth, api_keys, chats, export

# Initialize database
init_db()

app = FastAPI(
    title="LLM Chat API",
    description="API for managing LLM chats with multiple providers",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(api_keys.router)
app.include_router(chats.router)
app.include_router(export.router)


@app.get("/")
async def root():
    return {"message": "LLM Chat API", "version": "1.0.0"}


@app.get("/health")
async def health():
    return {"status": "healthy"}

