# WariPlus — PRD v2 (Full App + Real Predictive Model + Synthetic Data)

**Supersedes:** `WariPlus_PRD.md` + `WariPlus_Technical_Architecture.md` (still valid for pages/API/sitemap — this doc updates the **prediction layer** and adds the **synthetic data + ML training pipeline**, and restates the full app for one self-contained reference.)

**What changed:** the MVP no longer uses a hand-rolled EWMA trend line as its only forecaster. It now trains a real regression model — the same approach validated in your own notebook against the `crowd_flow_india_2_years` Kaggle dataset (Random Forest, ~35% accuracy within ±1,000 people) — and adapts it to the Wari using a **synthetic data generator**, since that Kaggle dataset is real Indian crowd data but not Wari-specific or fine-grained enough on its own.

---

## 1. Why the Kaggle Dataset Alone Isn't Enough, and What Synthetic Data Fixes

The dataset gives you 730 rows: one crowd-count reading per landmark per day, with `Weather`, `Holiday`, `Event`, `Temperature`, and calendar features. That's genuinely useful signal — it confirms which external factors move crowd size (festival vs. regular day, weekend, weather) — but it has two gaps relative to what WariPlus needs:

1. **Granularity.** WariPlus needs a forecast per *zone*, updated every ~60 seconds, along a 250km route. The Kaggle data is one reading per *landmark* per *day*. There's no minute-level, per-checkpoint structure to learn from directly.
2. **Route specificity.** None of the 13 places in the dataset (Taj Mahal, Red Fort, Qutub Minar, etc.) are the Wari route. A narrow ghat behaves differently from a Delhi monument's forecourt, and the Wari's 3-week single-direction procession is a different crowd pattern than a tourist site's daily in-and-out flow.

**The fix:** use the Kaggle dataset for what it's good for — learning the *shape* of how weather, holidays, events, and time-of-day move crowd size in an Indian public-gathering context — and generate a **synthetic Wari-specific dataset** that reuses that learned shape but re-parameterizes it for actual Wari zones, actual route geometry, and minute-level readings. Train the same model type (Random Forest, since it was your own best performer) on the **combined** real + synthetic data, then keep retraining it as real leader-ping data comes in during live events.

![ML Pipeline](diagram_ml_pipeline.png)

---

## 2. Synthetic Data Generator — Design

### 2.1 Schema (mirrors the Kaggle columns, remapped to Wari zones)

| Kaggle column | WariPlus synthetic equivalent |
|---|---|
| `Date`, `Time` | `date`, `time` — but generated at **minute-level** resolution, not daily |
| `Place` | `zone_id` — one of the defined Wari checkpoint/ghat zones (e.g., `Wakhari-Ghat-1`, `Temple-Approach`, `Phaltan-Checkpoint`) instead of tourist landmarks |
| `Crowd_Count (in Thousands)` | `density` — estimated headcount in that zone at that minute |
| `Weather` | same categories (Sunny/Cloudy/Rainy), sampled with monsoon-season bias since Ashadhi Wari falls in the monsoon window |
| `Holiday` | `Yes`/`No`, but re-centered: every day of the Wari itself is effectively a "holiday-equivalent" high-crowd context |
| `Event` | re-scoped to Wari-relevant event types: `Palkhi Departure`, `Palkhi Arrival`, `Regular Walking Day`, `Rest Day at Halt` |
| `Temperature (°C)` | sampled in a narrower, season-appropriate range for Maharashtra in Ashadh (roughly 24–34°C) |
| `Region` | `Wari-Route-North` / `Wari-Route-Central` / `Wari-Route-South` (route segments) |
| `Transportation_Type` | `On-Foot` (dominant), `ST-Bus` (near halts), `Support-Vehicle` |
| derived: `Month`, `Hour`, `Weekday`, `Week_of_Year` | same derivation logic as your notebook (`pd.to_datetime(...).dt.month/hour/weekday`) |

### 2.2 Generation logic
For each `zone_id`, generate a 3-week time series at 1-minute resolution:

1. **Base curve:** a bell-shaped daily pattern peaking in early morning and evening (when Warkaris walk to avoid midday heat), flat/low overnight — this shape is a modeling assumption grounded in the Wari's known walking rhythm, not learned from Kaggle.
2. **Event multiplier:** apply a multiplier when `Event = Palkhi Departure/Arrival` (these are the known highest-density moments, e.g. departure from Dehu/Alandi, arrival at Pandharpur) — calibrate the multiplier's *relative* size using the Kaggle data's own `Festival`/`National Holiday` vs. `Regular Day` crowd-count ratio, since that ratio is real, learned signal even though the absolute numbers differ.
3. **Weather adjustment:** reduce density slightly on `Rainy` days, again using the Kaggle dataset's own Weather-vs-Crowd_Count relationship (fit a simple multiplier from that column rather than inventing one) — this is the direct, honest reuse of the real dataset's signal.
4. **Zone-specific capacity ceiling:** cap each zone's synthetic density at a physically plausible maximum (narrow ghats capped lower than open fields near a halt) — sourced from the route/zone definitions in `/dashboard/settings`, not from Kaggle (Kaggle has no zone-width analog).
5. **Noise:** add Gaussian noise scaled to ~10% of the base value per minute, so the series isn't perfectly smooth (real pings won't be either).

### 2.3 Implementation (Python, run offline — not part of the live app)

```python
# scripts/generate_synthetic_wari_data.py
import pandas as pd, numpy as np

kaggle = pd.read_excel("crowd_flow_india_2_years_new.xlsx")

# Learn real, reusable ratios from the Kaggle data instead of guessing them
event_multiplier = (
    kaggle.groupby("Event")["Crowd_Count (in Thousands)"].mean()
    / kaggle[kaggle["Event"] == "Regular Day"]["Crowd_Count (in Thousands)"].mean()
).to_dict()

weather_multiplier = (
    kaggle.groupby("Weather")["Crowd_Count (in Thousands)"].mean()
    / kaggle["Crowd_Count (in Thousands)"].mean()
).to_dict()

ZONES = {
    "Temple-Approach":     {"cap": 45000, "base_peak_hour": 6},
    "Wakhari-Ghat-1":      {"cap": 18000, "base_peak_hour": 7},
    "Phaltan-Checkpoint":  {"cap": 25000, "base_peak_hour": 18},
    # ...remaining zones from the route definition
}
WARI_EVENTS = ["Palkhi Departure", "Palkhi Arrival", "Regular Walking Day", "Rest Day at Halt"]

rows = []
for zone_id, cfg in ZONES.items():
    for minute in pd.date_range("2026-06-20", "2026-07-11", freq="1min"):  # ~3-week Wari window
        hour_factor = np.exp(-((minute.hour - cfg["base_peak_hour"]) ** 2) / 18)  # bell curve around peak hour
        event = np.random.choice(WARI_EVENTS, p=[0.05, 0.05, 0.75, 0.15])
        weather = np.random.choice(list(weather_multiplier), p=[0.35, 0.25, 0.40])  # monsoon-biased
        base = cfg["cap"] * hour_factor
        density = base * event_multiplier.get(event.split()[0], 1.0) * weather_multiplier[weather]
        density += np.random.normal(0, density * 0.10)  # noise
        density = float(np.clip(density, 0, cfg["cap"]))
        rows.append({
            "date": minute.date(), "time": minute.time(), "zone_id": zone_id,
            "density": density, "weather": weather, "event": event,
            "temperature_c": np.random.uniform(24, 34),
            "month": minute.month, "hour": minute.hour, "weekday": minute.weekday(),
        })

synthetic = pd.DataFrame(rows)
synthetic.to_csv("synthetic_wari_data.csv", index=False)
```

This script is run **once, offline**, before the hackathon demo (or before a real deployment goes live), to produce a training set — it is not part of the live app's request path.

---

## 3. Model Training (reuses your notebook's pipeline almost directly)

Combine the real Kaggle rows (renamed/remapped columns) with the synthetic Wari rows into one training set, then reuse the exact preprocessing + model choice from your own notebook, since Random Forest was already your empirically best performer:

```python
# scripts/train_model.py
import pandas as pd, joblib
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error

combined = pd.read_csv("combined_training_data.csv")  # Kaggle (remapped) + synthetic_wari_data.csv

categorical = ["zone_id", "weather", "event"]
numerical = ["temperature_c", "month", "hour", "weekday"]
X = combined[categorical + numerical]
y = combined["density"]

preprocessor = ColumnTransformer([
    ("num", StandardScaler(), numerical),
    ("cat", OneHotEncoder(handle_unknown="ignore"), categorical),
])
model = Pipeline([
    ("preprocess", preprocessor),
    ("regressor", RandomForestRegressor(n_estimators=200, random_state=42)),
])

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
model.fit(X_train, y_train)
print("MAE:", mean_absolute_error(y_test, model.predict(X_test)))

joblib.dump(model, "model.pkl")
```

**Retraining cadence:** re-run this script whenever a meaningful amount of real leader-ping data has accumulated (e.g., nightly during a live Wari), appending real `(zone_id, timestamp, weather, event, actual_density)` rows to `combined_training_data.csv` so the model gradually shifts from synthetic-dominated to real-data-dominated without any pipeline change.

---

## 4. Serving the Model (new component vs. the earlier architecture)

The earlier architecture ran prediction as pure JavaScript math (EWMA) inside the Node background worker. A trained scikit-learn model needs a Python runtime to load and run — so this adds **one new service**:

| Component | Runs on | Role |
|---|---|---|
| **ML Inference Service** (new) | Render (separate Python web service, FastAPI) | Loads `model.pkl`, exposes `POST /predict` accepting `{zone_id, weather, event, temperature, month, hour, weekday}`, returns `{predicted_density}` |
| Predictive Worker (Node) | Render (existing) | On its existing 30–60s loop, now calls the ML Inference Service instead of computing EWMA directly; keeps EWMA as a **fallback** if the ML service is unreachable |
| Everything else | unchanged | Vercel (Next.js pages/API), Render (Postgres, Socket.io, SMS gateway) — all exactly as in the prior architecture doc |

```python
# ml-service/main.py (FastAPI, deployed as its own Render web service)
from fastapi import FastAPI
import joblib, pandas as pd

app = FastAPI()
model = joblib.load("model.pkl")

@app.post("/predict")
def predict(payload: dict):
    df = pd.DataFrame([payload])
    prediction = model.predict(df)[0]
    return {"predicted_density": float(prediction)}
```

```ts
// server/predictive-worker.ts — updated call site
const response = await fetch(`${ML_SERVICE_URL}/predict`, {
  method: "POST",
  body: JSON.stringify({ zone_id: zone.id, weather, event, temperature, month, hour, weekday }),
});
const { predicted_density } = await response.json();
if (predicted_density >= zone.safeCapacityThreshold) {
  await emitZoneAlert(zone.id, { forecast: predicted_density, current: density });
}
// Fallback: if fetch fails/times out, use the previous EWMA linear-trend calculation instead.
```

**Confidence framing for the demo:** be upfront, including to judges, that ±1,000 accuracy on the Kaggle benchmark reflects real-world crowd unpredictability, not a modeling shortcoming — your own notebook's conclusion ("absolute precision is often unnecessary or unattainable" for planning-grade forecasts) is the right framing to reuse verbatim in the pitch.

---

## 5. Updated System Architecture (full picture)

```
CLIENTS                    VERCEL                          RENDER
--------                   ------                          ------
Leader/Vol PWA  ──HTTPS──▶ Next.js pages + API routes ──▶  PostgreSQL (source of truth)
Admin Dashboard ─HTTPS/WSS▶ (/, /app/*, /dashboard/*,      Socket.io (real-time push)
SMS fallback    ─webhook─▶  /api/**, NextAuth)             Predictive Worker (Node)
                                  │                              │  calls
                                  │  DB writes (Prisma)          ▼
                                  └─────────────────────▶  ML Inference Service (Python/FastAPI)
                                                             loads model.pkl, returns forecast
                                                                  │
                                                             SMS Gateway integration
```

Everything from the earlier `WariPlus_Technical_Architecture.md` (event contract table, dispatch logic, offline/BLE-mesh relay behavior) is unchanged — the only structural addition is the ML Inference Service and the training/synthetic-data scripts that feed it.

---

## 6. Full App Reference (condensed — see `WariPlus_PRD.md` for full page-by-page detail)

### 6.1 Sitemap
```
/                    Public landing page
/login               Role-based auth (OTP for leader/volunteer, email for admin)
/onboarding          Dindi group registration

/app/home            Leader home — zone status, beacon, connectivity state
/app/emergency       One-tap emergency (hold-to-confirm)
/app/flag            Flag-instruction screen (fires on zone:alert)
/app/tasks(/[id])    Volunteer task list + detail
/app/lost-found(/scan)  Report + BLE scan for lost persons
/app/profile         Leader/volunteer profile & skills

/dashboard                 Live map (heatmap + predicted-breach overlay)
/dashboard/alerts(/[id])   Active alerts + dispatch
/dashboard/resources       Ambulances/trucks/beds/volunteer coverage
/dashboard/incidents       Full incident log
/dashboard/lost-found      Case board
/dashboard/connectivity    Per-zone channel health (cellular/BLE/SMS)
/dashboard/volunteers      Roster + manual task assignment
/dashboard/settings        Zone boundaries, thresholds, user management
```

### 6.2 Data model additions (on top of the earlier Prisma schema)
```prisma
model TrainingRecord {
  id           String   @id @default(cuid())
  zoneId       String
  timestamp    DateTime
  weather      String
  event        String
  temperature  Float
  actualDensity Float
  source       DataSource // KAGGLE | SYNTHETIC | REAL_PING
}
```
`Zone` gains a `safeCapacityThreshold Float` field (already implied in the earlier doc, now explicitly the value passed to the ML service's threshold comparison).

### 6.3 Tech stack (updated)
| Layer | Technology |
|---|---|
| Frontend/API | Next.js 14+, TypeScript, Tailwind — **Vercel** |
| Real-time | Socket.io — **Render** |
| Database | PostgreSQL + Prisma — **Render** |
| Predictive worker | Node.js background service — **Render** |
| **ML inference (new)** | **Python, FastAPI, scikit-learn (RandomForestRegressor), joblib — separate Render web service** |
| **Model training (new, offline)** | **Python, pandas, scikit-learn — run locally/CI, not a live service** |
| Auth | NextAuth.js |
| Offline/PWA | next-pwa, IndexedDB |
| Mesh relay | Web Bluetooth API |
| SMS fallback | Twilio/local gateway |
| Maps | React-Leaflet + OpenStreetMap |

### 6.4 Build phases (updated)
| Phase | Scope |
|---|---|
| **MVP (hackathon)** | Full leader/volunteer/admin pages; **trained Random Forest model served via FastAPI on Render**, using the combined Kaggle + synthetic Wari dataset; EWMA kept as automatic fallback; simulated pings for the live demo |
| **Phase 2** | Real Web Bluetooth mesh relay; SMS fallback wired to a real gateway; first real-Wari ping data starts flowing into `TrainingRecord` |
| **Phase 3** | Scheduled retraining job (nightly) blending real ping data in, gradually reducing reliance on synthetic rows; explore LSTM upgrade once enough real multi-day history exists |

---

## 7. What to Say About This in the Pitch/Report
- Name the Kaggle dataset and your own prior model comparison explicitly — it's real, credible groundwork, and judges can verify it.
- Be direct about the gap it doesn't close (no Wari-specific, minute-level data exists yet) and frame the synthetic generator as the deliberate, documented bridge — not a way of hiding that gap.
- State the retraining plan (real pings gradually replacing synthetic rows) as the path from "reasonable estimate on day one" to "genuinely learned, Wari-specific model by the second or third Wari cycle."
