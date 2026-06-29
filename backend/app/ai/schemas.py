from pydantic import BaseModel, Field
from typing import List, Dict, Any

class AlertCountsSchema(BaseModel):
    critical: int = 0
    warning: int = 0
    info: int = 0

class ProductionSummarySchema(BaseModel):
    status: str # NORMAL, WARNING, CRITICAL
    total_eggs_collected: int
    deviation_pct: float
    explanation: str

class CriticalSiloSchema(BaseModel):
    silo_id: str
    house_name: str
    days_remaining: float

class FeedRunoutSummarySchema(BaseModel):
    status: str # NORMAL, WARNING, CRITICAL
    days_remaining_system_wide: float
    critical_silos: List[CriticalSiloSchema]

class MortalityTrendsSchema(BaseModel):
    status: str # NORMAL, WARNING, CONCERNING
    system_wide_rate_pct: float
    anomaly_detected: bool
    explanation: str

class AttentionSiteSchema(BaseModel):
    site_id: str
    site_name: str
    severity: str # CRITICAL, WARNING
    reason: str

class ActionableRecommendationSchema(BaseModel):
    id: str
    category: str # HEALTH, FEED, PRODUCTION, ENVIRONMENT
    severity: str # CRITICAL, WARNING, OPTIMIZATION
    title: str
    reasoning: str
    confidence_score: float
    action_steps: List[str]

class ExecutiveMorningSummarySchema(BaseModel):
    overall_health_score: float
    alert_counts: AlertCountsSchema
    production_summary: ProductionSummarySchema
    feed_runout_summary: FeedRunoutSummarySchema
    mortality_trends: MortalityTrendsSchema
    attention_required_sites: List[AttentionSiteSchema]
    top_actionable_recommendations: List[ActionableRecommendationSchema]


# ==========================================
# ADVANCED MACHINE LEARNING SYSTEM SCHEMAS
# ==========================================

class AnomalyDetectionRequest(BaseModel):
    flock_id: str
    metric_type: str  # MORTALITY, WATER_INTAKE, TEMPERATURE, EGG_LAY
    time_series_data: List[Dict[str, Any]]


class AnomalyExplanation(BaseModel):
    anomaly_detected: bool
    confidence_score: float
    statistical_deviation_z_score: float
    causal_factors: List[str]
    description: str
    suggested_corrective_action: str


class FeedForecastRequest(BaseModel):
    flock_id: str
    current_level_kg: float
    capacity_kg: float
    daily_burn_rate_kg: float
    bird_age_days: int
    breed: str
    temp_max_c: float = 21.0


class FeedForecastResponse(BaseModel):
    days_to_depletion: float
    projected_refill_needed_by: str
    weekly_feed_requirement_kg: float
    estimated_feed_cost_usd: float
    feed_conversion_ratio_fcr: float
    confidence_score: float
    insights: str


class EggForecastRequest(BaseModel):
    flock_id: str
    bird_age_days: int
    breed: str
    current_count: int
    historical_lay_rates_pct: List[float]


class EggForecastResponse(BaseModel):
    forecasted_lay_rate_pct: float
    projected_daily_eggs: int
    deviation_from_breed_target_pct: float
    drop_risk_score_pct: float
    causal_explanation: str
    confidence_score: float


class ChatMessage(BaseModel):
    role: str  # user, assistant, system
    content: str


class AssistantChatRequest(BaseModel):
    message: str
    history: List[ChatMessage] = []


class AssistantChatResponse(BaseModel):
    response: str
    suggested_questions: List[str] = []
    confidence_score: float

