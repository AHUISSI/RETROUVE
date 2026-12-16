"""Sécurité des mots de passe et dépendance d'authentification."""

from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerifyMismatchError
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from fastapi import Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.user import User
from app.core.jwt import decode_access_token

password_hasher = PasswordHasher()


def hash_password(password: str) -> str:
    """Produit un hash Argon2 du mot de passe."""

    return password_hasher.hash(password)


def verify_password(password: str, hashed_password: str) -> bool:
    """Vérifie un mot de passe contre son hash Argon2."""

    try:
        return password_hasher.verify(hashed_password, password)
    except (VerifyMismatchError, InvalidHashError):
        return False

bearer_scheme = HTTPBearer(
    bearerFormat="JWT",
    scheme_name="JWT Bearer",
    description="Saisissez directement le jeton JWT obtenu depuis POST /auth/login.",
    auto_error=False,
)


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Authentification invalide ou expirée.",
        headers={"WWW-Authenticate": "Bearer"},
    )

    if credentials is None:
        raise credentials_exception

    token = credentials.credentials
    payload = decode_access_token(token)

    if payload is None:
        raise credentials_exception

    user_id = payload.get("sub")

    if user_id is None:
        raise credentials_exception

    from uuid import UUID

    try:
        parsed_user_id = UUID(user_id)
    except (TypeError, ValueError):
        raise credentials_exception

    user = db.query(User).filter(
        User.id == parsed_user_id
    ).first()

    if user is None:
        raise credentials_exception

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Ce compte est désactivé."
        )

    return user
