from pydantic import BaseModel, ConfigDict
from typing import Any

class PredictRequest(BaseModel):
    model_config = ConfigDict(extra='forbid')
    
    observed_crowd_count: float
    observed_density_per_m2: float
    observed_crowd_change_1min: float
    observed_crowd_change_5min: float
    observed_flow_rate_5min: float
    
    observed_crowd_lag_1min: float
    observed_crowd_lag_5min: float
    observed_crowd_lag_10min: float
    observed_crowd_lag_15min: float
    observed_density_lag_1min: float
    observed_density_lag_5min: float
    observed_density_lag_10min: float
    observed_density_lag_15min: float
    
    observed_density_roll_mean_5min: float
    observed_density_roll_mean_15min: float
    observed_density_roll_std_15min: float
    observed_density_slope_5min: float
    
    mean_velocity_mps: float
    observed_adjacent_density_avg: float
    zone_area_m2: float
    safe_capacity_assumption: float
    coverage_corrected_density: float
    destination_pressure: float
    
    zone: Any
    zone_archetype: Any
    event: Any
    schedule_phase: Any
    palkhi_wave: Any
    weather: Any
    
    temperature_c: float
    day_of_week: int
    hour: int
    minute: int
    hour_sin: float
    hour_cos: float
    route_day: int
    route_completion: float
    
    is_destination_zone: int
    reporting_coverage: float
    leader_ping_count: int
    observed_anomaly_score: float
    
    palkhi_wave_change_5min: float
    palkhi_wave_change_15min: float


class PredictResponse(BaseModel):
    predicted_delta_density_15: float
    predicted_density_t_plus_15: float
    inference_time_ms: float
    model_version: str = "1.0.0"
