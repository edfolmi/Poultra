from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from uuid import UUID
from datetime import date
from typing import List

from app.database.session import get_db
from app.database import models
from app.modules.auth.dependencies import get_current_user, require_farm_manager, require_executive
from app.modules.farm.schemas import (
    SiteCreate, SiteOut, HouseCreate, HouseOut, FlockCreate, FlockOut, 
    DailyMetricsCreate, DailyMetricsOut
)

router = APIRouter()

# ----------------- SITES -----------------

@router.get("", response_model=List[SiteOut])
def list_sites(
    current_user: models.User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    """List all sites belonging to the user's organization."""
    return db.query(models.Site).filter(models.Site.organization_id == current_user.organization_id).all()

@router.post("", response_model=SiteOut, status_code=status.HTTP_201_CREATED)
def create_site(
    payload: SiteCreate,
    current_user: models.User = Depends(require_executive),
    db: Session = Depends(get_db)
):
    """Create a new farming site (Executive only)."""
    new_site = models.Site(
        organization_id=current_user.organization_id,
        name=payload.name,
        region=payload.region
    )
    db.add(new_site)
    db.commit()
    db.refresh(new_site)
    return new_site


# ----------------- HOUSES -----------------

@router.get("/{site_id}/houses", response_model=List[HouseOut])
def list_houses(
    site_id: UUID,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """List all houses within a specific site, checking organization boundaries."""
    site = db.query(models.Site).filter(
        models.Site.id == site_id, 
        models.Site.organization_id == current_user.organization_id
    ).first()
    if not site:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Site not found")
    
    return db.query(models.House).filter(models.House.site_id == site_id).all()

@router.post("/{site_id}/houses", response_model=HouseOut, status_code=status.HTTP_201_CREATED)
def create_house(
    site_id: UUID,
    payload: HouseCreate,
    current_user: models.User = Depends(require_farm_manager),
    db: Session = Depends(get_db)
):
    """Create a new poultry house inside a site (Farm Manager or Executive)."""
    site = db.query(models.Site).filter(
        models.Site.id == site_id, 
        models.Site.organization_id == current_user.organization_id
    ).first()
    if not site:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Site not found")

    new_house = models.House(
        site_id=site_id,
        name=payload.name,
        house_type=payload.house_type,
        capacity=payload.capacity
    )
    db.add(new_house)
    db.commit()
    db.refresh(new_house)
    return new_house


# ----------------- FLOCKS -----------------

@router.get("/houses/{house_id}/flocks", response_model=List[FlockOut])
def list_flocks(
    house_id: UUID,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """List all flocks within a poultry house."""
    house = db.query(models.House).join(models.Site).filter(
        models.House.id == house_id,
        models.Site.organization_id == current_user.organization_id
    ).first()
    if not house:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="House not found")

    return db.query(models.Flock).filter(models.Flock.house_id == house_id).all()

@router.post("/houses/{house_id}/flocks", response_model=FlockOut, status_code=status.HTTP_201_CREATED)
def create_flock(
    house_id: UUID,
    payload: FlockCreate,
    current_user: models.User = Depends(require_farm_manager),
    db: Session = Depends(get_db)
):
    """Introduce a new bird flock cohort to a house."""
    house = db.query(models.House).join(models.Site).filter(
        models.House.id == house_id,
        models.Site.organization_id == current_user.organization_id
    ).first()
    if not house:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="House not found")

    # Ensure no other active flocks are in this house currently
    active_flock = db.query(models.Flock).filter(
        models.Flock.house_id == house_id, 
        models.Flock.status == "ACTIVE"
    ).first()
    if active_flock:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, 
            detail="House currently contains an active flock cohort. Deplete it first."
        )

    new_flock = models.Flock(
        house_id=house_id,
        breed=payload.breed,
        placement_date=payload.placement_date,
        initial_count=payload.initial_count,
        current_count=payload.initial_count,
        status="ACTIVE"
    )
    db.add(new_flock)
    db.commit()
    db.refresh(new_flock)
    return new_flock


# ----------------- DAILY METRICS -----------------

@router.post("/flocks/{flock_id}/metrics", response_model=DailyMetricsOut, status_code=status.HTTP_201_CREATED)
def record_daily_metrics(
    flock_id: UUID,
    payload: DailyMetricsCreate,
    current_user: models.User = Depends(require_farm_manager),
    db: Session = Depends(get_db)
):
    """Post daily telemetry parameters (mortality, water, feed, egg metrics) for a flock.
    Updates bird current count and computes flock age dynamically.
    """
    flock = db.query(models.Flock).join(models.House).join(models.Site).filter(
        models.Flock.id == flock_id,
        models.Site.organization_id == current_user.organization_id
    ).first()
    if not flock:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Flock cohort not found")
        
    if flock.status == "DEPLETED":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, 
            detail="Cannot record metrics for a depleted flock"
        )

    # Check unique constraint (metrics already recorded for today)
    existing_metrics = db.query(models.DailyMetrics).filter(
        models.DailyMetrics.flock_id == flock_id,
        models.DailyMetrics.record_date == payload.record_date
    ).first()
    if existing_metrics:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, 
            detail=f"Daily telemetry already logged for date {payload.record_date}"
        )

    # Compute bird age in days
    age_delta = payload.record_date - flock.placement_date
    bird_age_days = age_delta.days
    if bird_age_days < 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Record date cannot precede the flock placement date"
        )

    # Process atomic update inside a transaction block
    try:
        new_metrics = models.DailyMetrics(
            flock_id=flock_id,
            record_date=payload.record_date,
            bird_age_days=bird_age_days,
            mortality_count=payload.mortality_count,
            culled_count=payload.culled_count,
            feed_consumed_kg=payload.feed_consumed_kg,
            water_consumed_liters=payload.water_consumed_liters,
            eggs_collected=payload.eggs_collected,
            eggs_cracked=payload.eggs_cracked,
            average_egg_weight_g=payload.average_egg_weight_g,
            temp_min_c=payload.temp_min_c,
            temp_max_c=payload.temp_max_c,
            humidity_avg_pct=payload.humidity_avg_pct
        )
        db.add(new_metrics)
        
        # Decrement flock size
        total_lost = payload.mortality_count + payload.culled_count
        flock.current_count = max(0, flock.current_count - total_lost)
        
        db.commit()
        db.refresh(new_metrics)
        return new_metrics
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to record daily telemetry metrics: {str(e)}"
        )
