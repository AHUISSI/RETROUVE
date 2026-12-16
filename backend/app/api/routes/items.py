
"""Routes API pour la gestion des objets et des signalements."""

import qrcode

from pathlib import Path
from uuid import uuid4, UUID
from io import BytesIO

from PIL import Image

from fastapi import (
    APIRouter, Depends, File, Form,
    HTTPException, UploadFile, status
)
from fastapi.responses import StreamingResponse

from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

from app.db.session import get_db
from app.models.item import Item
from app.models.user import User
from app.models.found_report import FoundReport

from app.schemas.item import ItemResponse
from app.schemas.found_report import (
    FoundReportStatusUpdate,
    FoundReportManagementResponse
)

from app.core.security import get_current_user
from app.core.config import settings
from app.models.notification import Notification

router = APIRouter(prefix="/items", tags=["Objets"])

UPLOAD_DIR = Path("uploads/items")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

MAX_FILE_SIZE = 5 * 1024 * 1024

ALLOWED_FORMATS = {
    "JPEG": ".jpg",
    "PNG": ".png",
    "WEBP": ".webp"
}


async def validate_image(photo: UploadFile) -> tuple[bytes, str]:
    """Vérifie la taille et le format réel de l'image."""

    contents = await photo.read(MAX_FILE_SIZE + 1)

    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="L'image ne doit pas dépasser 5 Mo."
        )

    try:
        image = Image.open(BytesIO(contents))
        image_format = image.format
        image.verify()

    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Le fichier envoyé n'est pas une image valide."
        )

    if image_format not in ALLOWED_FORMATS:
        raise HTTPException(
            status_code=400,
            detail="Format autorisé : JPG, PNG ou WEBP."
        )

    return contents, image_format


def save_image(contents: bytes, extension: str) -> str:
    """Enregistre l'image et retourne son URL."""

    filename = f"{uuid4().hex}{extension}"
    file_path = UPLOAD_DIR / filename

    with file_path.open("wb") as image_file:
        image_file.write(contents)

    return f"/uploads/items/{filename}"


# =====================================================
# ROUTES DES SIGNALEMENTS
# Les routes fixes doivent précéder les routes dynamiques.
# =====================================================

@router.get(
    "/reports",
    response_model=list[FoundReportManagementResponse]
)
def get_all_my_reports(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Récupère tous les signalements des objets de l'utilisateur."""

    reports = db.query(FoundReport, Item).join(
        Item,
        FoundReport.item_id == Item.id
    ).filter(
        Item.user_id == current_user.id
    ).order_by(
        FoundReport.created_at.desc()
    ).all()

    return [
        {
            "id": str(report.id),
            "item_id": str(item.id),
            "item_name": item.name,
            "item_category": item.category,
            "finder_name": report.finder_name,
            "finder_contact": report.finder_contact,
            "message": report.message,
            "found_location": report.found_location,
            "status": report.status,
            "created_at": report.created_at
        }
        for report, item in reports
    ]


@router.patch("/reports/{report_id}")
def update_report_status(
    report_id: UUID,
    report_data: FoundReportStatusUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Modifie le statut d'un signalement."""

    report = db.query(FoundReport).join(
        Item,
        FoundReport.item_id == Item.id
    ).filter(
        FoundReport.id == report_id,
        Item.user_id == current_user.id
    ).first()

    if report is None:
        raise HTTPException(
            status_code=404,
            detail="Signalement introuvable."
        )

    report.status = report_data.status

    try:
        db.commit()
        db.refresh(report)

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Impossible de modifier le signalement."
        )

    return {
        "message": "Statut du signalement mis à jour.",
        "status": report.status
    }


@router.delete(
    "/reports/{report_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_report(
    report_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Supprime un signalement appartenant à l'utilisateur."""

    report = db.query(FoundReport).join(
        Item,
        FoundReport.item_id == Item.id
    ).filter(
        FoundReport.id == report_id,
        Item.user_id == current_user.id
    ).first()

    if report is None:
        raise HTTPException(
            status_code=404,
            detail="Signalement introuvable."
        )

    try:
        db.delete(report)
        db.commit()

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Impossible de supprimer le signalement."
        )

    return None


# =====================================================
# ROUTES DES NOTIFICATIONS
# =====================================================

@router.get("/notifications")
def get_my_notifications(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Récupère les notifications et leur compteur."""

    notifications = db.query(Notification).filter(
        Notification.user_id == current_user.id
    ).order_by(
        Notification.created_at.desc()
    ).all()

    unread_count = db.query(Notification).filter(
        Notification.user_id == current_user.id,
        Notification.is_read == False
    ).count()

    return {
        "notifications": [
            {
                "id": str(notification.id),
                "item_id": str(notification.item_id),
                "report_id": str(notification.report_id),
                "title": notification.title,
                "message": notification.message,
                "is_read": notification.is_read,
                "created_at": notification.created_at
            }
            for notification in notifications
        ],
        "unread_count": unread_count
    }


@router.patch("/notifications/read-all")
def mark_all_notifications_as_read(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Marque toutes les notifications comme lues."""

    try:
        db.query(Notification).filter(
            Notification.user_id == current_user.id,
            Notification.is_read == False
        ).update(
            {"is_read": True},
            synchronize_session=False
        )

        db.commit()

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Impossible de modifier les notifications."
        )

    return {
        "message": "Toutes les notifications ont été marquées comme lues."
    }


@router.patch("/notifications/{notification_id}/read")
def mark_notification_as_read(
    notification_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Marque une notification comme lue."""

    notification = db.query(Notification).filter(
        Notification.id == notification_id,
        Notification.user_id == current_user.id
    ).first()

    if notification is None:
        raise HTTPException(
            status_code=404,
            detail="Notification introuvable."
        )

    try:
        notification.is_read = True
        db.commit()

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Impossible de modifier la notification."
        )

    return {
        "message": "Notification marquée comme lue."
    }


@router.delete(
    "/notifications/{notification_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_notification(
    notification_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Supprime une notification de l'utilisateur connecté."""

    notification = db.query(Notification).filter(
        Notification.id == notification_id,
        Notification.user_id == current_user.id
    ).first()

    if notification is None:
        raise HTTPException(
            status_code=404,
            detail="Notification introuvable."
        )

    try:
        db.delete(notification)
        db.commit()

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Impossible de supprimer la notification."
        )

    return None


# =====================================================
# ROUTES DES OBJETS
# =====================================================

@router.post(
    "/",
    response_model=ItemResponse,
    status_code=status.HTTP_201_CREATED
)
async def create_item(
    name: str = Form(..., min_length=2, max_length=150),
    category: str = Form(..., min_length=2, max_length=100),
    description: str | None = Form(None),
    photo: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Valide et sauvegarde une photo, puis crée l'objet."""

    contents, image_format = await validate_image(photo)

    extension = ALLOWED_FORMATS[image_format]
    photo_url = save_image(contents, extension)

    new_item = Item(
        user_id=current_user.id,
        name=name,
        category=category,
        description=description,
        photo_url=photo_url
    )

    try:
        db.add(new_item)
        db.commit()
        db.refresh(new_item)

    except SQLAlchemyError:
        db.rollback()

        file_path = UPLOAD_DIR / photo_url.rsplit("/", 1)[-1]

        if file_path.exists():
            file_path.unlink()

        raise HTTPException(
            status_code=500,
            detail="Impossible d'enregistrer l'objet."
        )

    finally:
        await photo.close()

    return new_item


@router.get(
    "/",
    response_model=list[ItemResponse]
)
def get_my_items(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Liste les objets du propriétaire selon leur date de création."""

    return db.query(Item).filter(
        Item.user_id == current_user.id
    ).order_by(Item.created_at.desc()).all()


@router.get(
    "/{item_id}",
    response_model=ItemResponse
)
def get_item(
    item_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Retourne un objet appartenant à l'utilisateur courant."""

    item = db.query(Item).filter(
        Item.id == item_id,
        Item.user_id == current_user.id
    ).first()

    if item is None:
        raise HTTPException(
            status_code=404,
            detail="Objet introuvable."
        )

    return item


@router.put(
    "/{item_id}",
    response_model=ItemResponse
)
async def update_item(
    item_id: UUID,
    name: str = Form(..., min_length=2, max_length=150),
    category: str = Form(..., min_length=2, max_length=100),
    description: str | None = Form(None),
    photo: UploadFile | None = File(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Met à jour les informations d'un objet et remplace sa photo si nécessaire."""

    item = db.query(Item).filter(
        Item.id == item_id,
        Item.user_id == current_user.id
    ).first()

    if item is None:
        raise HTTPException(
            status_code=404,
            detail="Objet introuvable."
        )

    old_photo_url = item.photo_url
    new_photo_url = None

    try:
        if photo is not None:
            contents, image_format = await validate_image(photo)
            extension = ALLOWED_FORMATS[image_format]
            new_photo_url = save_image(contents, extension)
            item.photo_url = new_photo_url

        item.name = name
        item.category = category
        item.description = description

        db.commit()
        db.refresh(item)

    except SQLAlchemyError:
        db.rollback()

        if new_photo_url:
            new_file = UPLOAD_DIR / new_photo_url.rsplit("/", 1)[-1]
            if new_file.exists():
                new_file.unlink()

        raise HTTPException(
            status_code=500,
            detail="Impossible de modifier l'objet."
        )

    finally:
        if photo is not None:
            await photo.close()

    if new_photo_url and old_photo_url:
        old_file = UPLOAD_DIR / old_photo_url.rsplit("/", 1)[-1]

        if old_file.exists():
            old_file.unlink()

    return item


@router.delete(
    "/{item_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_item(
    item_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Supprime un objet et sa photo locale après validation propriétaire."""

    item = db.query(Item).filter(
        Item.id == item_id,
        Item.user_id == current_user.id
    ).first()

    if item is None:
        raise HTTPException(
            status_code=404,
            detail="Objet introuvable."
        )

    photo_url = item.photo_url

    try:
        db.delete(item)
        db.commit()

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Impossible de supprimer l'objet."
        )

    if photo_url:
        photo_path = UPLOAD_DIR / photo_url.rsplit("/", 1)[-1]

        if photo_path.exists():
            photo_path.unlink()

    return None


# =====================================================
# QR CODE
# =====================================================

@router.get("/{item_id}/qrcode")
def generate_item_qrcode(
    item_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Génère un QR code PNG vers la fiche publique de l'objet."""

    item = db.query(Item).filter(
        Item.id == item_id,
        Item.user_id == current_user.id
    ).first()

    if item is None:
        raise HTTPException(
            status_code=404,
            detail="Objet introuvable."
        )

    public_url = (
        f"{settings.PUBLIC_BASE_URL.rstrip('/')}"
        f"/public/items/{item.qr_token}"
    )

    qr = qrcode.QRCode(
        version=None,
        error_correction=qrcode.constants.ERROR_CORRECT_M,
        box_size=10,
        border=4
    )

    qr.add_data(public_url)
    qr.make(fit=True)

    image = qr.make_image(
        fill_color="black",
        back_color="white"
    )

    buffer = BytesIO()
    image.save(buffer, format="PNG")
    buffer.seek(0)

    return StreamingResponse(
        buffer,
        media_type="image/png",
        headers={
            "Content-Disposition":
                f'attachment; filename="retrouve_{item.id}.png"'
        }
    )


# =====================================================
# SIGNALEMENTS D'UN OBJET PARTICULIER
# =====================================================

@router.get("/{item_id}/reports")
def get_item_reports(
    item_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Liste les signalements reçus pour un objet précis."""
    item = db.query(Item).filter(
        Item.id == item_id,
        Item.user_id == current_user.id
    ).first()

    if item is None:
        raise HTTPException(
            status_code=404,
            detail="Objet introuvable."
        )

    reports = db.query(FoundReport).filter(
        FoundReport.item_id == item.id
    ).order_by(
        FoundReport.created_at.desc()
    ).all()

    return [
        {
            "id": str(report.id),
            "finder_name": report.finder_name,
            "finder_contact": report.finder_contact,
            "message": report.message,
            "found_location": report.found_location,
            "status": report.status,
            "created_at": report.created_at
        }
        for report in reports
    ]
