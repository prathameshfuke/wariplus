/**
 * WariPlus — Shared TypeScript Types
 *
 * These types are derived from the Prisma schema and used across:
 *   - services/api     (Node API)
 *   - services/worker  (Predictive worker)
 *   - apps/dashboard   (Next.js frontend)
 *   - apps/mobile      (React Native)
 *
 * Keep in sync with prisma/schema.prisma.
 * Do NOT import Prisma directly in apps/ — use these types.
 */

// ─── Re-export Prisma enums ─────────────────────────────────────────────────
// Allows consumers to use typed enums without a direct Prisma dependency.
export type {
  Role,
  ZoneStatus,
  ZoneArchetype,
  LeaderStatus,
  VolunteerStatus,
  IncidentType,
  Severity,
  IncidentStatus,
  ResourceType,
  ResourceStatus,
  DispatchStatus,
  ObsSource,
  ConnChannel,
  ConnStatus,
  LostStatus,
  TaskStatus,
  DataSource,
  PredConf,
} from "@prisma/client";

// ─── Zone ────────────────────────────────────────────────────────────────────

/** Current + predicted state of a zone as surfaced to the dashboard. */
export interface ZoneState {
  zoneId: string;
  code: string; // A–H
  name: string;
  status: import("@prisma/client").ZoneStatus;
  predictedStatus: import("@prisma/client").ZoneStatus | null;
  currentDensity: number;
  safeCapacity: number;
  areaM2: number;
  activeLeaders: number;
  lastUpdatedAt: string; // ISO-8601
}

// ─── Prediction ──────────────────────────────────────────────────────────────

/**
 * The prediction contract shared between the predictive worker
 * and the dashboard. Mirrors the Prediction DB entity.
 *
 * Reconstruction formula (worker computes, never client):
 *   predictedDensityT15 = observedDensity + predictedDeltaDensity15
 */
export interface ZonePrediction {
  zoneId: string;
  observedDensity: number;
  predictedDeltaDensity15: number;
  predictedDensityT15: number; // observedDensity + predictedDeltaDensity15
  predictedCrowdT15: number;
  capacity: number;
  predictedStatus: import("@prisma/client").ZoneStatus;
  confidence: import("@prisma/client").PredConf;
  modelVersion: string;
  breachExpectedAt: string | null; // ISO-8601 or null
  createdAt: string; // ISO-8601
}

// ─── ML Service contract ─────────────────────────────────────────────────────

/**
 * Request body sent from the predictive worker to FastAPI /predict.
 * Exact field list is authoritative from services/ml-service/models/metadata.json.
 * Model: GradientBoostingRegressor predicting delta_density_15.
 * Do NOT use Random Forest or model.pkl — those are superseded.
 */
export interface MLPredictRequest {
  // Current state
  observed_crowd_count: number;
  observed_density_per_m2: number;

  // Recent changes
  observed_crowd_change_1min: number;
  observed_crowd_change_5min: number;
  observed_flow_rate_5min: number;

  // Lags — crowd
  observed_crowd_lag_1min: number;
  observed_crowd_lag_5min: number;
  observed_crowd_lag_10min: number;
  observed_crowd_lag_15min: number;

  // Lags — density
  observed_density_lag_1min: number;
  observed_density_lag_5min: number;
  observed_density_lag_10min: number;
  observed_density_lag_15min: number;

  // Rolling statistics
  observed_density_roll_mean_5min: number;
  observed_density_roll_mean_15min: number;
  observed_density_roll_std_15min: number;
  observed_density_slope_5min: number;

  // Movement
  mean_velocity_mps: number;

  // Spatial context
  observed_adjacent_density_avg: number;
  zone_area_m2: number;
  safe_capacity_assumption: number;

  // Route / event context (categorical → OneHotEncoder in pipeline)
  zone: string; // "A" | "B" | … | "H"
  zone_archetype: string;
  event: string;
  schedule_phase: string;
  palkhi_wave: number;
  route_day: number;
  route_completion: number;
  is_destination_zone: boolean;
  destination_pressure: number;
  palkhi_wave_change_5min: number;
  palkhi_wave_change_15min: number;

  // Environment
  weather: string;
  temperature_c: number;
  day_of_week: number;
  hour: number;
  minute: number;
  hour_sin: number;
  hour_cos: number;

  // Sensor quality (computed by worker, not stored in DB)
  reporting_coverage: number;
  leader_ping_count: number;
  coverage_corrected_density: number; // observedDensity / reportingCoverage
  observed_anomaly_score: number;
}

/** Response from FastAPI /predict. */
export interface MLPredictResponse {
  predicted_delta_density_15: number;
  current_density: number;
  predicted_density_t_plus_15: number; // current_density + predicted_delta_density_15
  model_version: string;
  confidence: "ML"; // FastAPI always returns ML; worker sets EWMA_FALLBACK on failure
}

// ─── Observation ─────────────────────────────────────────────────────────────

/** Payload for POST /observations. */
export interface ObservationSubmit {
  zoneId: string;
  observedCrowdCount: number;
  observedDensityM2: number;
  reportingCoverage?: number;
  leaderPingCount?: number;
  estimatedGroupSize?: number;
  inflow?: number;
  outflow?: number;
  meanVelocityMps?: number;
  weather?: string;
  temperatureC?: number;
  source: import("@prisma/client").ObsSource;
  bleMessageId?: string;
  observedAt: string; // ISO-8601
}

// ─── Incident ────────────────────────────────────────────────────────────────

export interface IncidentCreate {
  zoneId: string;
  type: import("@prisma/client").IncidentType;
  severity: import("@prisma/client").Severity;
  description?: string;
  lat?: number;
  lng?: number;
}

// ─── Dispatch ────────────────────────────────────────────────────────────────

export interface DispatchCreate {
  incidentId?: string;
  zoneId: string;
  resourceId: string;
  etaMinutes?: number;
}

// ─── API response envelope ───────────────────────────────────────────────────

export interface ApiSuccess<T> {
  data: T;
  message?: string;
}

export interface ApiError {
  error: string;
  message?: string;
  details?: unknown;
}
