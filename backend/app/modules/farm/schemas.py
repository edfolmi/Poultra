from pydantic import BaseModel
from uuid import UUID
from datetime import date, datetime
from typing import Optional, List

# Site Schemas
class SiteCreate(BaseModel):
    name: str
    region: str

class SiteOut(BaseModel):
    id: UUID
    organization_id: UUID
    name: str
    region: str
    created_at: datetime

    class Config:
        from_attributes = True

# House Schemas
class HouseCreate(BaseModel):
    name: str
    house_type: str # LAYER, BREEDER, REARING
    capacity: int

class HouseOut(BaseModel):
    id: UUID
    site_id: UUID
    name: str
    house_type: str
    capacity: int
    created_at: datetime

    class Config:
        from_attributes = True

# Flock Schemas
class FlockCreate(BaseModel):
    breed: str # LOHMANN_BROWN, HY_LINE, COBB_500
    placement_date: date
    initial_count: int

class FlockOut(BaseModel):
    id: UUID
    house_id: UUID
    breed: str
    placement_date: date
    initial_count: int
    current_count: int
    status: str
    depletion_date: Optional[date] = None

    class Config:
        from_attributes = True

# Daily Metrics Schemas
class DailyMetricsCreate(BaseModel):
    record_date: date
    mortality_count: int = 0
    culled_count: int = 0
    feed_consumed_kg: float = 0.0
    water_consumed_liters: float = 0.0
    eggs_collected: int = 0
    eggs_cracked: int = 0
    average_egg_weight_g: float = 0.0
    temp_min_c: Optional[float] = None
    temp_max_c: Optional[float] = None
    humidity_avg_pct: Optional[float] = None

class DailyMetricsOut(BaseModel):
    id: UUID
    flock_id: UUID
    record_date: date
    bird_age_days: int
    mortality_count: int
    culled_count: int
    feed_consumed_kg: float
    water_consumed_liters: float
    eggs_collected: int
    eggs_cracked: int
    average_egg_weight_g: float
    temp_min_c: Optional[float] = None
    temp_max_c: Optional[float] = None
    humidity_avg_pct: Optional[float] = None

    class Config:
        from_attributes = True
