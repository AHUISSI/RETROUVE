"""Configuration SQLAlchemy et cycle de vie des sessions PostgreSQL."""

from sqlalchemy import create_engine, URL
from sqlalchemy.orm import sessionmaker, DeclarativeBase

from app.core.config import settings


DATABASE_URL = URL.create(
    drivername="postgresql+psycopg",
    username=settings.DB_USER,
    password=settings.DB_PASSWORD,
    host=settings.DB_HOST,
    port=settings.DB_PORT,
    database=settings.DB_NAME,
)


engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    echo=settings.APP_ENV == "development"
)


SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    autocommit=False
)


class Base(DeclarativeBase):
    pass


def get_db():
    """Fournit une session SQLAlchemy pour les dépendances FastAPI.

    La session est automatiquement fermée à la fin du traitement de la
    requête, même lorsque celui-ci termine avec une exception.
    """

    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()