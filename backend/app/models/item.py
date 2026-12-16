"""Modèle SQLAlchemy représentant un objet enregistré."""

import uuid
import secrets
from datetime import datetime, timezone
from typing import TYPE_CHECKING

from sqlalchemy import String, Text, DateTime, ForeignKey, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.session import Base

if TYPE_CHECKING:
    from app.models.found_report import FoundReport
    from app.models.user import User


class Item(Base):
    """Objet appartenant à un utilisateur, identifié par un jeton QR unique."""

    __tablename__ = "items"

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    name: Mapped[str] = mapped_column(
        String(150),
        nullable=False
    )

    category: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    description: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )

    photo_url: Mapped[str] = mapped_column(
        Text,
        nullable=False
    )

    qr_token: Mapped[str] = mapped_column(
        String(64),
        unique=True,
        nullable=False,
        index=True,
        default=lambda: secrets.token_urlsafe(32)
    )

    status: Mapped[str] = mapped_column(
        String(30),
        default="active",
        nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )

    owner: Mapped["User"] = relationship(
        back_populates="items"
    )

    reports: Mapped[list["FoundReport"]] = relationship(
        back_populates="item",
        cascade="all, delete-orphan"
    )

    def __repr__(self) -> str:
        """Return a concise, useful representation of the item."""
        return (
            f"Item(id={self.id!r}, name={self.name!r}, "
            f"category={self.category!r}, status={self.status!r})"
        )