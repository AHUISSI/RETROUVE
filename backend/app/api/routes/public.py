
"""Routes publiques de RETROUVE."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

from app.db.session import get_db
from app.models.item import Item
from app.models.found_report import FoundReport
from app.models.notification import Notification

from app.schemas.found_report import (
    PublicItemResponse,
    FoundReportCreate,
    FoundReportResponse
)

router = APIRouter(prefix="/public", tags=["Public"])


@router.get(
    "/items/{qr_token}",
    response_model=PublicItemResponse
)
def get_public_item(
    qr_token: str,
    db: Session = Depends(get_db)
):
    """Retourne les informations publiques d'un objet actif."""

    item = db.query(Item).filter(
        Item.qr_token == qr_token,
        Item.status == "active"
    ).first()

    if item is None:
        raise HTTPException(
            status_code=404,
            detail="Objet introuvable ou indisponible."
        )

    return item


@router.post(
    "/items/{qr_token}/reports",
    response_model=FoundReportResponse,
    status_code=status.HTTP_201_CREATED
)
def create_found_report(
    qr_token: str,
    report_data: FoundReportCreate,
    db: Session = Depends(get_db)
):
    """Enregistre un signalement trouvé et crée sa notification."""
    item = db.query(Item).filter(
        Item.qr_token == qr_token,
        Item.status == "active"
    ).first()

    if item is None:
        raise HTTPException(
            status_code=404,
            detail="Objet introuvable ou indisponible."
        )

    new_report = FoundReport(
        item_id=item.id,
        finder_name=report_data.finder_name,
        finder_contact=report_data.finder_contact,
        message=report_data.message,
        found_location=report_data.found_location
    )

    try:
        db.add(new_report)
        db.flush()

        new_notification = Notification(
            user_id=item.user_id,
            item_id=item.id,
            report_id=new_report.id,
            title="Nouvel objet retrouvé",
            message=(
                f"Une personne a signalé avoir retrouvé "
                f"votre objet « {item.name} »."
            )
        )

        db.add(new_notification)
        db.commit()
        db.refresh(new_report)

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Impossible d'enregistrer le signalement."
        )

    return FoundReportResponse(
        id=str(new_report.id),
        status=new_report.status,
        message="Votre signalement a été transmis avec succès."
    )
