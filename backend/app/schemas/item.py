"""Schémas Pydantic pour la gestion des objets."""

from uuid import UUID
from datetime import datetime
from pydantic import BaseModel, Field

class ItemCreate(BaseModel):
    """Données attendues lors de la création programmatique d'un objet."""

    name: str = Field(min_length=2, max_length=150)
    category: str = Field(min_length=2, max_length=100)
    description: str | None = None


class ItemResponse(BaseModel):
    """Informations exposées pour un objet enregistré."""

    id: UUID
    name: str
    category: str
    description: str | None
    photo_url: str
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}