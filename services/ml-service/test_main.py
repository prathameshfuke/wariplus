import pytest
from fastapi.testclient import TestClient
from main import app, ml_models

# Mock model for testing without loading the real 400MB joblib in the test suite
class MockModel:
    def predict(self, df):
        return [0.05]

@pytest.fixture(autouse=True)
def setup_mock_model():
    ml_models["forecaster"] = MockModel()
    yield
    ml_models.clear()

client = TestClient(app)

def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "healthy", "model_loaded": True}

def test_model_info():
    response = client.get("/model-info")
    assert response.status_code == 200
    assert response.json()["expected_features_count"] == 43

def test_predict_success():
    payload = {
        "observed_crowd_count": 100.0,
        "observed_density_per_m2": 1.5,
        "observed_crowd_change_1min": 0.0,
        "observed_crowd_change_5min": 0.0,
        "observed_flow_rate_5min": 0.0,
        "observed_crowd_lag_1min": 0.0,
        "observed_crowd_lag_5min": 0.0,
        "observed_crowd_lag_10min": 0.0,
        "observed_crowd_lag_15min": 0.0,
        "observed_density_lag_1min": 0.0,
        "observed_density_lag_5min": 0.0,
        "observed_density_lag_10min": 0.0,
        "observed_density_lag_15min": 0.0,
        "observed_density_roll_mean_5min": 0.0,
        "observed_density_roll_mean_15min": 0.0,
        "observed_density_roll_std_15min": 0.0,
        "observed_density_slope_5min": 0.0,
        "mean_velocity_mps": 0.5,
        "observed_adjacent_density_avg": 1.0,
        "zone_area_m2": 1000.0,
        "safe_capacity_assumption": 2000.0,
        "coverage_corrected_density": 1.5,
        "destination_pressure": 0.0,
        "zone": "ZONE_A",
        "zone_archetype": "TEMPLE",
        "event": "NORMAL",
        "schedule_phase": "MORNING",
        "palkhi_wave": "NONE",
        "weather": "CLEAR",
        "temperature_c": 30.0,
        "day_of_week": 1,
        "hour": 10,
        "minute": 30,
        "hour_sin": 0.5,
        "hour_cos": 0.5,
        "route_day": 1,
        "route_completion": 0.1,
        "is_destination_zone": 0,
        "reporting_coverage": 1.0,
        "leader_ping_count": 5,
        "observed_anomaly_score": 0.0,
        "palkhi_wave_change_5min": 0.0,
        "palkhi_wave_change_15min": 0.0
    }
    
    response = client.post("/predict", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["predicted_delta_density_15"] == 0.05
    assert data["predicted_density_t_plus_15"] == 1.55
    assert "inference_time_ms" in data

def test_predict_validation_error():
    # Missing fields
    response = client.post("/predict", json={"observed_crowd_count": 100.0})
    assert response.status_code == 422
