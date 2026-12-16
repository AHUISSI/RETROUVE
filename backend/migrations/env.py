
"""Configuration Alembic utilisée pour les migrations PostgreSQL."""

from logging.config import fileConfig

from alembic import context

from app.db.session import Base, engine
from app.models import FoundReport, Item, User, Notification

config = context.config

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

target_metadata = Base.metadata


def run_migrations_offline():
    """Exécute une migration en mode hors ligne, sans connexion SQL."""

    context.configure(
        url=engine.url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online():
    """Exécute une migration avec une connexion PostgreSQL active."""

    with engine.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
        )

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()