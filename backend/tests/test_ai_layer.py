import pytest
from unittest.mock import MagicMock
from app.ai.providers import GroqProvider
from app.ai.engine import (
    AnomalyDetectionEngine,
    FeedForecastingEngine,
    EggProductionForecastingEngine,
    ExecutiveAssistantEngine
)
from app.ai.schemas import ChatMessage

def test_anomaly_detection_local_baseline():
    # Arrange
    mock_llm = MagicMock()
    mock_llm.generate_json.return_value = {
        "anomaly_detected": True,
        "confidence_score": 0.95,
        "statistical_deviation_z_score": 3.12,
        "causal_factors": ["High Max Temp (26.5C)", "Water/Feed ratio drop"],
        "description": "Subtle midnight thermal anomaly correlates with mortality uptick in House 12.",
        "suggested_corrective_action": "Verify fan relay triggers on cooling deck."
    }
    
    engine = AnomalyDetectionEngine(llm_provider=mock_llm)
    time_series = [
        {"value": 15},
        {"value": 4},
        {"value": 3},
        {"value": 5},
        {"value": 4}
    ]

    # Act
    result = engine.detect_anomalies(
        flock_id="flk-101",
        metric_type="MORTALITY",
        time_series_data=time_series
    )

    # Assert
    assert result.anomaly_detected is True
    assert result.statistical_deviation_z_score > 1.5
    assert "High Max Temp (26.5C)" in result.causal_factors
    assert mock_llm.generate_json.called

def test_feed_forecasting_engine():
    # Arrange
    mock_llm = MagicMock()
    mock_llm.generate_json.return_value = {
        "days_to_depletion": 1.5,
        "projected_refill_needed_by": "Tuesday 08:00 AM",
        "weekly_feed_requirement_kg": 4060.0,
        "estimated_feed_cost_usd": 1380.40,
        "feed_conversion_ratio_fcr": 2.05,
        "confidence_score": 0.98,
        "insights": "Silo will hit critical empty limit in 36 hours. Supply depletion is imminent."
    }

    engine = FeedForecastingEngine(llm_provider=mock_llm)

    # Act
    result = engine.generate_feed_forecast(
        flock_id="flk-101",
        current_level_kg=850.0,
        capacity_kg=15000.0,
        daily_burn_rate_kg=580.0,
        bird_age_days=28,
        breed="LOHMANN_BROWN",
        temp_max_c=25.8
    )

    # Assert
    assert result.days_to_depletion == 1.5
    assert result.weekly_feed_requirement_kg == 4060.0
    assert result.feed_conversion_ratio_fcr == 2.05
    assert "critical empty limit" in result.insights

def test_egg_production_forecasting_engine():
    # Arrange
    mock_llm = MagicMock()
    mock_llm.generate_json.return_value = {
        "forecasted_lay_rate_pct": 88.2,
        "projected_daily_eggs": 17640,
        "deviation_from_breed_target_pct": -6.3,
        "drop_risk_score_pct": 63.0,
        "causal_explanation": "Flock has suffered an egg drop following the water restriction event.",
        "confidence_score": 0.92
    }

    engine = EggProductionForecastingEngine(llm_provider=mock_llm)

    # Act
    result = engine.generate_egg_forecast(
        flock_id="flk-101",
        bird_age_days=28,
        breed="LOHMANN_BROWN",
        current_count=20000,
        historical_lay_rates_pct=[88.2, 94.5, 94.2]
    )

    # Assert
    assert result.forecasted_lay_rate_pct == 88.2
    assert result.projected_daily_eggs == 17640
    assert result.deviation_from_breed_target_pct == -6.3
    assert result.confidence_score == 0.92

def test_executive_assistant_engine_chat():
    # Arrange
    mock_llm = MagicMock()
    mock_llm.generate_json.return_value = {
        "response": "### Daily Operations Summary\n\nAll metrics are within nominal limits, except for **Silo #4 (House 12)** which is projected to run out of feed in **1.5 days**.",
        "suggested_questions": ["What is the refill schedule for Silo 4?", "Show mortality logs for House 12."],
        "confidence_score": 0.97
    }

    engine = ExecutiveAssistantEngine(llm_provider=mock_llm)

    # Act
    result = engine.conduct_chat_turn(
        user_message="Are there any urgent issues today?",
        chat_history=[ChatMessage(role="user", content="Hello assistant")],
        farm_context={"silos": [{"id": "s-102", "days_autonomy": 1.5}]}
    )

    # Assert
    assert "Silo #4 (House 12)" in result.response
    assert len(result.suggested_questions) == 2
    assert result.confidence_score == 0.97
