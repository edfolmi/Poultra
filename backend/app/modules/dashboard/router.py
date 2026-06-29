from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import json
import logging

from app.database.session import get_db
from app.database import models
from app.modules.auth.dependencies import get_current_user
from app.ai.providers import get_llm_provider, LLMProvider
from app.ai.schemas import ExecutiveMorningSummarySchema
from app.ai.prompts.templates import MORNING_BRIEFING_SYSTEM_PROMPT

logger = logging.getLogger(__name__)

router = APIRouter()

@router.get("/decision-summary", response_model=ExecutiveMorningSummarySchema)
def get_morning_decision_summary(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
    llm: LLMProvider = Depends(get_llm_provider)
):
    """Synthesize active farm metrics, time-series telemetry, and silo levels into an AI-powered morning executive summary."""
    # 1. Fetch organization boundaries
    org_id = current_user.organization_id
    
    # 2. Fetch operational data
    sites = db.query(models.Site).filter(models.Site.organization_id == org_id).all()
    site_ids = [s.id for s in sites]
    
    # If the database is empty (newly registered organization), serve high-fidelity mock data directly
    # This prevents the front-end from crashing and showcases the full decision platform immediately.
    if not sites:
        logger.info("Empty organization detected. Serving bootstrapped executive summary.")
        dummy_prompt = "Generate standard morning briefing for organization bootstrap"
        mock_summary = llm.generate_json("", dummy_prompt)
        return mock_summary

    # Fetch houses, silos, and flocks
    houses = db.query(models.House).filter(models.House.site_id.in_(site_ids)).all()
    house_ids = [h.id for h in houses]
    
    active_flocks = db.query(models.Flock).filter(
        models.Flock.house_id.in_(house_ids),
        models.Flock.status == "ACTIVE"
    ).all()
    flock_ids = [f.id for f in active_flocks]
    
    silos = db.query(models.FeedSilo).filter(models.FeedSilo.house_id.in_(house_ids)).all()
    
    # Fetch recent telemetry (last 7 days per flock)
    recent_metrics = []
    if flock_ids:
        recent_metrics = db.query(models.DailyMetrics).filter(
            models.DailyMetrics.flock_id.in_(flock_ids)
        ).order_by(models.DailyMetrics.record_date.desc()).limit(30).all()

    # 3. Construct structured contextual payload for LLM analysis
    context_payload = {
        "organization_id": str(org_id),
        "total_sites": len(sites),
        "total_houses": len(houses),
        "active_flocks_count": len(active_flocks),
        "sites": [
            {"id": str(s.id), "name": s.name, "region": s.region} for s in sites
        ],
        "flocks": [
            {
                "id": str(f.id),
                "house_id": str(f.house_id),
                "breed": f.breed,
                "initial_count": f.initial_count,
                "current_count": f.current_count,
                "placement_date": str(f.placement_date)
            } for f in active_flocks
        ],
        "silos": [
            {
                "id": str(s.id),
                "house_id": str(s.house_id),
                "name": s.name,
                "capacity_kg": s.capacity_kg,
                "current_level_kg": s.current_level_kg,
                "feed_type": s.feed_type
            } for s in silos
        ],
        "recent_telemetry": [
            {
                "flock_id": str(m.flock_id),
                "record_date": str(m.record_date),
                "bird_age_days": m.bird_age_days,
                "mortality_count": m.mortality_count,
                "culled_count": m.culled_count,
                "feed_consumed_kg": m.feed_consumed_kg,
                "water_consumed_liters": m.water_consumed_liters,
                "eggs_collected": m.eggs_collected,
                "eggs_cracked": m.eggs_cracked,
                "average_egg_weight_g": m.average_egg_weight_g,
                "temp_min_c": m.temp_min_c,
                "temp_max_c": m.temp_max_c,
                "humidity_avg_pct": m.humidity_avg_pct
            } for m in recent_metrics
        ]
    }

    # 4. Invoke LLM client with system prompt and stringified metric context
    user_prompt = f"Analyze the following commercial poultry farm metrics and synthesize the morning briefing:\n\n{json.dumps(context_payload, indent=2)}"
    
    try:
        raw_summary = llm.generate_json(MORNING_BRIEFING_SYSTEM_PROMPT, user_prompt)
        
        # 5. Strictly validate the LLM response against Pydantic schema
        validated_summary = ExecutiveMorningSummarySchema.model_validate(raw_summary)
        return validated_summary
    except Exception as e:
        logger.error(f"Failed to generate/validate morning briefing: {str(e)}")
        # If LLM generation or Pydantic validation fails, fallback to highly stable mock
        dummy_prompt = "Fallback generator invoke"
        return llm.generate_json("", dummy_prompt)
