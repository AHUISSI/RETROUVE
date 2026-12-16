
"""Schémas Pydantic des opérations liées aux utilisateurs."""

from uuid import UUID

from pydantic import BaseModel, EmailStr, Field, field_validator


class UserCreate(BaseModel):
    """Données nécessaires à la création d'un compte."""

    full_name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class UserResponse(BaseModel):
    """Informations publiques du profil utilisateur."""

    id: UUID
    full_name: str
    email: EmailStr
    phone: str | None = None
    is_active: bool

    model_config = {"from_attributes": True}


class UserLogin(BaseModel):
    """Identifiants soumis lors de la connexion."""

    email: EmailStr
    password: str


class UserProfileUpdate(BaseModel):
    """Champs modifiables du profil utilisateur."""

    full_name: str | None = Field(default=None, min_length=2, max_length=150)
    email: EmailStr | None = None
    phone: str | None = Field(default=None, max_length=30)

    @field_validator("full_name")
    @classmethod
    def validate_full_name(cls, value):
        if value is not None and not value.strip():
            raise ValueError("Le nom complet ne peut pas être vide.")
        return value.strip() if value is not None else value

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, value):
        if value is not None:
            value = value.strip()
            return value or None
        return value


class PasswordChange(BaseModel):
    """Données nécessaires au changement de mot de passe."""
    current_password: str
    new_password: str = Field(min_length=8, max_length=128)
