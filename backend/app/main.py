from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="AI Decision Intelligence Platform for Commercial Poultry Farms",
    version="1.0.0",
    docs_url="/api/v1/docs",
    redoc_url="/api/v1/redoc",
    openapi_url="/api/v1/openapi.json",
)

# Set up CORS middleware to allow requests from Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict to specific Vercel domains
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/v1/health", tags=["Health"])
def health_check():
    """Simple health check endpoint for testing router connectivity."""
    return {
        "status": "healthy",
        "project": settings.PROJECT_NAME,
        "environment": settings.ENVIRONMENT
    }

from app.modules.auth import router as auth_router
from app.modules.farm import router as farm_router
from app.modules.feed import router as feed_router
from app.modules.dashboard import router as dashboard_router
from app.modules.assistant import router as assistant_router

# Mount domain module routers
app.include_router(auth_router.router, prefix="/api/v1/auth", tags=["Authentication"])
app.include_router(farm_router.router, prefix="/api/v1/sites", tags=["Farms & Sites"])
app.include_router(feed_router.router, prefix="/api/v1/feed", tags=["Feed Engine"])
app.include_router(dashboard_router.router, prefix="/api/v1/dashboard", tags=["Executive Summary"])
app.include_router(assistant_router.router, prefix="/api/v1/assistant", tags=["Executive Assistant"])


# app.include_router(mortality.router, prefix="/api/v1/mortality", tags=["Mortality Trends"])
# app.include_router(dashboard.router, prefix="/api/v1/dashboard", tags=["Decision summary"])
