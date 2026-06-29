import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, Float, Date, DateTime, Boolean, ForeignKey, UniqueConstraint, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.database.session import Base

# Helper function to generate timezone-aware UTC datetime
def utc_now():
    return datetime.now(timezone.utc)

class Organization(Base):
    __tablename__ = "organizations"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(100), nullable=False)
    tier = Column(String(20), default="ENTERPRISE") # ENTERPRISE, PRO, STANDARD
    created_at = Column(DateTime, default=utc_now)

    # Relationships
    users = relationship("User", back_populates="organization", cascade="all, delete-orphan")
    sites = relationship("Site", back_populates="organization", cascade="all, delete-orphan")
    recommendations = relationship("AIRecommendation", back_populates="organization", cascade="all, delete-orphan")


class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    organization_id = Column(UUID(as_uuid=True), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    first_name = Column(String(50), nullable=False)
    last_name = Column(String(50), nullable=False)
    role = Column(String(30), nullable=False) # CEO, COO, FARM_MANAGER, FEED_MANAGER, HATCHERY_MANAGER
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utc_now)

    # Relationships
    organization = relationship("Organization", back_populates="users")


class Site(Base):
    __tablename__ = "sites"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    organization_id = Column(UUID(as_uuid=True), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    name = Column(String(100), nullable=False)
    region = Column(String(100), nullable=False)
    created_at = Column(DateTime, default=utc_now)

    # Relationships
    organization = relationship("Organization", back_populates="sites")
    houses = relationship("House", back_populates="site", cascade="all, delete-orphan")


class House(Base):
    __tablename__ = "houses"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    site_id = Column(UUID(as_uuid=True), ForeignKey("sites.id", ondelete="CASCADE"), nullable=False, index=True)
    name = Column(String(50), nullable=False)
    house_type = Column(String(30), nullable=False) # LAYER, BREEDER, REARING
    capacity = Column(Integer, nullable=False)
    created_at = Column(DateTime, default=utc_now)

    # Relationships
    site = relationship("Site", back_populates="houses")
    flocks = relationship("Flock", back_populates="house", cascade="all, delete-orphan")
    silos = relationship("FeedSilo", back_populates="house", cascade="all, delete-orphan")


class Flock(Base):
    __tablename__ = "flocks"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    house_id = Column(UUID(as_uuid=True), ForeignKey("houses.id", ondelete="CASCADE"), nullable=False, index=True)
    breed = Column(String(50), nullable=False) # LOHMANN_BROWN, HY_LINE, COBB_500
    placement_date = Column(Date, nullable=False)
    initial_count = Column(Integer, nullable=False)
    current_count = Column(Integer, nullable=False)
    status = Column(String(20), default="ACTIVE") # ACTIVE, DEPLETED
    depletion_date = Column(Date, nullable=True)

    # Relationships
    house = relationship("House", back_populates="flocks")
    metrics = relationship("DailyMetrics", back_populates="flock", cascade="all, delete-orphan")


class DailyMetrics(Base):
    __tablename__ = "daily_metrics"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    flock_id = Column(UUID(as_uuid=True), ForeignKey("flocks.id", ondelete="CASCADE"), nullable=False, index=True)
    record_date = Column(Date, nullable=False, index=True)
    bird_age_days = Column(Integer, nullable=False)
    
    # Telemetry data
    mortality_count = Column(Integer, default=0)
    culled_count = Column(Integer, default=0)
    feed_consumed_kg = Column(Float, default=0.0)
    water_consumed_liters = Column(Float, default=0.0)
    
    # Production
    eggs_collected = Column(Integer, default=0)
    eggs_cracked = Column(Integer, default=0)
    average_egg_weight_g = Column(Float, default=0.0)
    
    # Environment
    temp_min_c = Column(Float, nullable=True)
    temp_max_c = Column(Float, nullable=True)
    humidity_avg_pct = Column(Float, nullable=True)

    # Core constraint: only one entry per flock per day
    __table_args__ = (
        UniqueConstraint("flock_id", "record_date", name="uq_flock_record_date"),
    )

    # Relationships
    flock = relationship("Flock", back_populates="metrics")


class FeedSilo(Base):
    __tablename__ = "feed_silos"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    house_id = Column(UUID(as_uuid=True), ForeignKey("houses.id", ondelete="CASCADE"), nullable=False, index=True)
    name = Column(String(50), nullable=False)
    capacity_kg = Column(Float, nullable=False)
    current_level_kg = Column(Float, nullable=False)
    feed_type = Column(String(50), nullable=False)
    last_refill_date = Column(DateTime, default=utc_now)

    # Relationships
    house = relationship("House", back_populates="silos")
    logs = relationship("FeedLog", back_populates="silo", cascade="all, delete-orphan")


class FeedLog(Base):
    __tablename__ = "feed_logs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    silo_id = Column(UUID(as_uuid=True), ForeignKey("feed_silos.id", ondelete="CASCADE"), nullable=False, index=True)
    record_time = Column(DateTime, default=utc_now, index=True)
    quantity_kg = Column(Float, nullable=False)
    direction = Column(String(20), nullable=False) # DISPENSE, REFILL

    # Relationships
    silo = relationship("FeedSilo", back_populates="logs")


class AIRecommendation(Base):
    __tablename__ = "ai_recommendations"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    organization_id = Column(UUID(as_uuid=True), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    category = Column(String(30), nullable=False, index=True) # HEALTH, FEED, PRODUCTION, ENVIRONMENT
    severity = Column(String(20), nullable=False, index=True) # CRITICAL, WARNING, OPTIMIZATION
    title = Column(String(255), nullable=False)
    description = Column(String, nullable=True) # Keep descriptions clear and descriptive
    reasoning = Column(String, nullable=True) # Fully explain confidence and analytical reason
    metrics_impacted = Column(JSON, nullable=True) # JSON array of indicators impacted
    confidence_score = Column(Float, default=1.0)
    status = Column(String(20), default="PENDING", index=True) # PENDING, ACKNOWLEDGED, DISMISSED
    action_steps = Column(JSON, nullable=True) # JSON array of actionable items
    created_at = Column(DateTime, default=utc_now, index=True)

    # Relationships
    organization = relationship("Organization", back_populates="recommendations")
