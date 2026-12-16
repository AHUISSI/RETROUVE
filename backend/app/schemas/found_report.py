
"""Schémas Pydantic pour les signalements."""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class PublicItemResponse(BaseModel):
    name: str
    category: str
    description: str | None
    photo_url: str


class FoundReportCreate(BaseModel):
    finder_name: str = Field(min_length=2, max_length=150)
    finder_contact: str = Field(min_length=5, max_length=255)
    message: str = Field(min_length=5, max_length=2000)
    found_location: str | None = Field(default=None, max_length=255)


class FoundReportResponse(BaseModel):
    id: str
    status: str
    message: str


class FoundReportStatusUpdate(BaseModel):
    status: Literal["pending", "in_progress", "recovered"]


class FoundReportManagementResponse(BaseModel):
    id: str
    item_id: str
    item_name: str
    item_category: str
    finder_name: str | None
    finder_contact: str | None
    message: str
    found_location: str | None
    status: str
    created_at: datetime
