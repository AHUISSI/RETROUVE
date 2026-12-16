"""Application FastAPI principale du projet RETROUVE."""
from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI, HTTPException
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from app.core.config import settings
from app.db.session import engine
from app.models import FoundReport as FoundReport
from app.models import Item as Item
from app.models import User as User
from app.api.routes.auth import router as auth_router
from fastapi.staticfiles import StaticFiles

from app.api.routes.items import router as items_router
from app.api.routes.public import router as public_router

app = FastAPI(
    title=settings.APP_NAME,
    description="Plateforme d'identification des objets par QR code",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount(
    "/uploads",
    StaticFiles(directory="uploads"),
    name="uploads"
)

app.include_router(auth_router)
app.include_router(items_router)
app.include_router(public_router)

@app.get("/")
def home():
    """Indique que l'application est accessible et opérationnelle."""

    return {
        "message": "Bienvenue sur RETROUVE",
        "status": "running"
    }


@app.get("/db-check")
def database_check():
    """Vérifie la disponibilité du moteur PostgreSQL."""

    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "database": "PostgreSQL",
            "status": "connected"
        }

    except SQLAlchemyError:
        raise HTTPException(
            status_code=503,
            detail="Database connection failed"
        )
    
