import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from datetime import date

from app.main import app
from app.database.session import Base, get_db
from app.database import models

# Use SQLite in-memory database for running fast, isolated, deterministic unit tests
SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

@pytest.fixture(scope="function")
def test_db():
    """Create a clean, isolated database session per test run."""
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()
        Base.metadata.drop_all(bind=engine)

@pytest.fixture(scope="function")
def client(test_db):
    """Override get_db dependency with test database engine."""
    def override_get_db():
        try:
            yield test_db
        finally:
            pass
    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()

def test_health_check(client):
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

def test_auth_workflow_and_decision_summary(client):
    # 1. Register Bootstrap CEO & Org
    register_payload = {
        "email": "ceo@poultra.com",
        "password": "strongpassword123",
        "first_name": "Marcus",
        "last_name": "Vance",
        "role": "CEO"
    }
    register_resp = client.post("/api/v1/auth/register-bootstrap", json=register_payload)
    assert register_resp.status_code == 201
    user_data = register_resp.json()
    assert user_data["email"] == "ceo@poultra.com"
    assert user_data["role"] == "CEO"

    # 2. Login
    login_payload = {
        "email": "ceo@poultra.com",
        "password": "strongpassword123"
    }
    login_resp = client.post("/api/v1/auth/login", json=login_payload)
    assert login_resp.status_code == 200
    login_data = login_resp.json()
    token = login_data["access_token"]
    assert token is not None
    
    auth_headers = {"Authorization": f"Bearer {token}"}

    # 3. Create Site
    site_payload = {"name": "North Site", "region": "North Region"}
    site_resp = client.post("/api/v1/sites", json=site_payload, headers=auth_headers)
    assert site_resp.status_code == 201
    site_data = site_resp.json()
    site_id = site_data["id"]

    # 4. Create House
    house_payload = {"name": "House 12", "house_type": "LAYER", "capacity": 25000}
    house_resp = client.post(f"/api/v1/sites/{site_id}/houses", json=house_payload, headers=auth_headers)
    assert house_resp.status_code == 201
    house_data = house_resp.json()
    house_id = house_data["id"]

    # 5. Create Flock Cohort
    flock_payload = {
        "breed": "LOHMANN_BROWN",
        "placement_date": "2026-06-01",
        "initial_count": 20000
    }
    flock_resp = client.post(f"/api/v1/sites/houses/{house_id}/flocks", json=flock_payload, headers=auth_headers)
    assert flock_resp.status_code == 201
    flock_data = flock_resp.json()
    flock_id = flock_data["id"]
    assert flock_data["current_count"] == 20000

    # 6. Record Daily Metrics & Telemetry
    metrics_payload = {
        "record_date": "2026-06-15",
        "mortality_count": 12,
        "culled_count": 2,
        "feed_consumed_kg": 2400.0,
        "water_consumed_liters": 6500.0,
        "eggs_collected": 18200,
        "eggs_cracked": 85,
        "average_egg_weight_g": 61.2,
        "temp_min_c": 19.8,
        "temp_max_c": 23.5,
        "humidity_avg_pct": 62.1
    }
    metrics_resp = client.post(f"/api/v1/sites/flocks/{flock_id}/metrics", json=metrics_payload, headers=auth_headers)
    assert metrics_resp.status_code == 201
    metrics_data = metrics_resp.json()
    assert metrics_data["bird_age_days"] == 14 # 15 - 1 = 14 days
    assert metrics_data["mortality_count"] == 12

    # 7. Verify Dashboard Decision Summary
    summary_resp = client.get("/api/v1/dashboard/decision-summary", headers=auth_headers)
    assert summary_resp.status_code == 200
    summary_data = summary_resp.json()
    assert "overall_health_score" in summary_data
    assert "production_summary" in summary_data
    assert "feed_runout_summary" in summary_data
