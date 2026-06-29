from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from sqlalchemy.pool import NullPool, QueuePool
from app.core.config import settings

# Determine if we should use NullPool for serverless production
# Serverless environments like Vercel scale horizontally and can easily exhaust DB connection limits
# if pooling is enabled at the app layer. Neon / Supabase provide native pooling endpoints instead.
if settings.ENVIRONMENT == "production":
    engine_options = {
        "poolclass": NullPool,
    }
else:
    engine_options = {
        "pool_size": 5,
        "max_overflow": 10,
        "pool_timeout": 30,
        "pool_recycle": 1800,
        "pool_pre_ping": True,
    }

# Create engine with production-appropriate pooling options
engine = create_engine(settings.DATABASE_URL, **engine_options)

# Create session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class for SQLAlchemy ORM models
Base = declarative_base()

def get_db():
    """Dependency for acquiring a database session.
    Ensures sessions are closed reliably after execution.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
