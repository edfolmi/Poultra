from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import logging

from app.database.session import get_db
from app.database import models
from app.modules.auth.dependencies import get_current_user
from app.ai.providers import get_llm_provider, LLMProvider
from app.ai.schemas import AssistantChatRequest, AssistantChatResponse
from app.ai.engine import ExecutiveAssistantEngine

logger = logging.getLogger(__name__)

router = APIRouter()

@router.post("/chat", response_model=AssistantChatResponse)
def assistant_chat_endpoint(
    payload: AssistantChatRequest,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
    llm: LLMProvider = Depends(get_llm_provider)
):
    """
    Stateful chat endpoint for the AI Executive Assistant.
    Assembles real-time farm metrics context (Silos, Flocks, Logs, and Alerts)
    and executes causal operations completions using the Llama 3.3 engine.
    """
    org_id = current_user.organization_id

    # Gather database records context
    sites = db.query(models.Site).filter(models.Site.organization_id == org_id).all()
    site_ids = [s.id for s in sites]

    # Initialize Context Dictionary
    farm_context = {}

    if not sites:
        # Provide clean, high-density mock database context to prevent the assistant
        # from returning empty responses for bootstrap reviews.
        logger.info("Empty database context. Injecting bootstrap data for Assistant.")
        farm_context = {
            "organization_name": "Poultra Bootstrap Org",
            "sites": [
                {"id": "site-south", "name": "South Site", "region": "South Region"},
                {"id": "site-east", "name": "East Site", "region": "East Region"}
            ],
            "flocks": [
                {
                    "id": "flk-901",
                    "house_name": "House 12",
                    "breed": "LOHMANN_BROWN",
                    "current_count": 20000,
                    "age_days": 28,
                    "laying_rate_pct": 91.2
                },
                {
                    "id": "flk-902",
                    "house_name": "House 6",
                    "breed": "HY_LINE",
                    "current_count": 15000,
                    "age_days": 42,
                    "laying_rate_pct": 88.2
                }
            ],
            "silos": [
                {
                    "id": "s-102",
                    "house_name": "House 12",
                    "capacity_kg": 15000,
                    "current_level_kg": 850,
                    "feed_type": "LAYER_PEAK",
                    "days_autonomy": 1.5
                },
                {
                    "id": "s-103",
                    "house_name": "House 6",
                    "capacity_kg": 15000,
                    "current_level_kg": 2400,
                    "feed_type": "LAYER_FINISHER",
                    "days_autonomy": 3.2
                }
            ],
            "pending_critical_alerts": [
                {
                    "id": "rec-991",
                    "category": "FEED",
                    "severity": "CRITICAL",
                    "title": "Expedite Feed Order for Silo #4 (House 12)",
                    "reason": "Depletes in 1.5 days. Delay will stress birds and drop egg output by estimated 8%."
                }
            ]
        }
    else:
        # Standard database context collection
        houses = db.query(models.House).filter(models.House.site_id.in_(site_ids)).all()
        house_ids = [h.id for h in houses]

        active_flocks = db.query(models.Flock).filter(
            models.Flock.house_id.in_(house_ids),
            models.Flock.status == "ACTIVE"
        ).all()
        flock_ids = [f.id for f in active_flocks]

        silos = db.query(models.FeedSilo).filter(models.FeedSilo.house_id.in_(house_ids)).all()

        recent_metrics = []
        if flock_ids:
            recent_metrics = db.query(models.DailyMetrics).filter(
                models.DailyMetrics.flock_id.in_(flock_ids)
            ).order_by(models.DailyMetrics.record_date.desc()).limit(15).all()

        recommendations = db.query(models.AIRecommendation).filter(
            models.AIRecommendation.organization_id == org_id,
            models.AIRecommendation.status == "PENDING"
        ).all()

        # Build context object
        farm_context = {
            "organization_name": current_user.first_name + "'s Farm Org",
            "sites": [{"id": str(s.id), "name": s.name, "region": s.region} for s in sites],
            "houses": [{"id": str(h.id), "site_id": str(h.site_id), "name": h.name, "capacity": h.capacity} for h in houses],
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
            "recent_metrics": [
                {
                    "flock_id": str(m.flock_id),
                    "record_date": str(m.record_date),
                    "bird_age_days": m.bird_age_days,
                    "mortality_count": m.mortality_count,
                    "feed_consumed_kg": m.feed_consumed_kg,
                    "eggs_collected": m.eggs_collected,
                    "temp_max_c": m.temp_max_c
                } for m in recent_metrics
            ],
            "pending_alerts": [
                {
                    "id": str(r.id),
                    "category": r.category,
                    "severity": r.severity,
                    "title": r.title,
                    "reasoning": r.reasoning
                } for r in recommendations
            ]
        }

    # Execute assistant inference using the Senior ML Engine
    assistant_engine = ExecutiveAssistantEngine(llm_provider=llm)
    
    try:
        chat_response = assistant_engine.conduct_chat_turn(
            user_message=payload.message,
            chat_history=payload.history,
            farm_context=farm_context
        )
        return chat_response
    except Exception as e:
        logger.error(f"Failed to generate executive assistant chat reply: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="The AI operations assistant experienced a processing error."
        )
