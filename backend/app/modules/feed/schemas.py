from pydantic import BaseModel
from uuid import UUID
from datetime import datetime
from typing import List

class FeedSiloCreate(BaseModel):
    name: str
    capacity_kg: float
    current_level_kg: float
    feed_type: str

class FeedSiloOut(BaseModel):
    id: UUID
    house_id: UUID
    name: str
    capacity_kg: float
    current_level_kg: float
    feed_type: str
    last_refill_date: datetime

    class Config:
        from_attributes = True

class FeedLogCreate(BaseModel):
    quantity_kg: float
    direction: str # DISPENSE, REFILL

class FeedLogOut(BaseModel):
    id: UUID
    silo_id: UUID
    record_time: datetime
    quantity_kg: float
    direction: str

    class Config:
        from_attributes = True
