from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from uuid import UUID
from datetime import datetime, timezone
from typing import List

from app.database.session import get_db
from app.database import models
from app.modules.auth.dependencies import get_current_user, require_feed_manager, require_farm_manager
from app.modules.feed.schemas import FeedSiloCreate, FeedSiloOut, FeedLogCreate, FeedLogOut

router = APIRouter()

@router.get("/houses/{house_id}/silos", response_model=List[FeedSiloOut])
def list_silos(
    house_id: UUID,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """List all feed silos linked to a specific house, validating organization boundaries."""
    house = db.query(models.House).join(models.Site).filter(
        models.House.id == house_id,
        models.Site.organization_id == current_user.organization_id
    ).first()
    if not house:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="House not found")
        
    return db.query(models.FeedSilo).filter(models.FeedSilo.house_id == house_id).all()

@router.post("/houses/{house_id}/silos", response_model=FeedSiloOut, status_code=status.HTTP_201_CREATED)
def create_silo(
    house_id: UUID,
    payload: FeedSiloCreate,
    current_user: models.User = Depends(require_feed_manager),
    db: Session = Depends(get_db)
):
    """Deploy a new feed silo in a house (Feed Managers only)."""
    house = db.query(models.House).join(models.Site).filter(
        models.House.id == house_id,
        models.Site.organization_id == current_user.organization_id
    ).first()
    if not house:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="House not found")

    new_silo = models.FeedSilo(
        house_id=house_id,
        name=payload.name,
        capacity_kg=payload.capacity_kg,
        current_level_kg=payload.current_level_kg,
        feed_type=payload.feed_type,
        last_refill_date=datetime.now(timezone.utc) if payload.current_level_kg > 0 else None
    )
    db.add(new_silo)
    db.commit()
    db.refresh(new_silo)
    return new_silo

@router.post("/silos/{silo_id}/logs", response_model=FeedLogOut, status_code=status.HTTP_201_CREATED)
def record_feed_log(
    silo_id: UUID,
    payload: FeedLogCreate,
    current_user: models.User = Depends(require_feed_manager),
    db: Session = Depends(get_db)
):
    """Log feed refills or dispensations and recalculate current silo levels atomically."""
    silo = db.query(models.FeedSilo).join(models.House).join(models.Site).filter(
        models.FeedSilo.id == silo_id,
        models.Site.organization_id == current_user.organization_id
    ).first()
    if not silo:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Feed Silo not found")

    # Transaction block
    try:
        new_log = models.FeedLog(
            silo_id=silo_id,
            quantity_kg=payload.quantity_kg,
            direction=payload.direction,
            record_time=datetime.now(timezone.utc)
        )
        db.add(new_log)

        # Update level
        if payload.direction == "REFILL":
            silo.current_level_kg = min(silo.capacity_kg, silo.current_level_kg + payload.quantity_kg)
            silo.last_refill_date = datetime.now(timezone.utc)
        elif payload.direction == "DISPENSE":
            silo.current_level_kg = max(0.0, silo.current_level_kg - payload.quantity_kg)
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, 
                detail="Invalid direction. Must be REFILL or DISPENSE."
            )
            
        db.commit()
        db.refresh(new_log)
        return new_log
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to record feed adjustments: {str(e)}"
        )
