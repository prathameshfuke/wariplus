# WariPlus — Master Project Context

## 1. Project Overview

WariPlus is a crowd-management and emergency-response platform for the Pandharpur/Ashadhi Wari. The intended users are police/control-room personnel, NGO coordinators, Dindi leaders, and volunteers.

The system combines:

- Live crowd monitoring
- 15-minute crowd-density forecasting
- Zone capacity / predicted-breach alerts
- Leader/volunteer workflows
- Emergency reporting
- Medical, food/water, and lost-and-found coordination
- Real-time dashboard updates
- Offline-first operation
- BLE mesh / relay
- SMS fallback
- Resource dispatch
- PostgreSQL + Prisma
- Node.js backend/worker
- Python/FastAPI ML inference
- Next.js/TypeScript frontend

The supplied HTML dashboard is the **UI/functionality reference**. Its information architecture should be preserved while rebuilding it as maintainable React/Next.js components.

---

# 2. Existing HTML Dashboard

The supplied HTML prototype is:

`index.html`

It is titled:

**WariPlus — वारी संचालन केंद्र**

It contains English/Marathi UI and represents the target control-room experience.

Important visible/interactive modules include:

- Leaders Active
- Emergencies Open
- Ambulances Free
- Last sync
- Live Route Map
- Live Incident Log
- Crowd Monitoring
- Volunteers
- Food & Water
- Medical
- Lost & Found
- Registration
- Connectivity
- Predicted Breach
- Current Alert
- Safe / Warning / Danger states
- Emergency reporting
- Dispatch
- Registered leaders
- Dindi and pilgrim information
- Nearest resources

The connectivity UI explicitly exposes:

- Cellular
- BT Mesh
- SMS Only

The HTML also shows predicted-danger behaviour, including a predicted breach overlay and time-to-breach messaging.

The dashboard includes demo incidents such as:

- Zone F density breach
- Medical dispatch
- Water station confirmation
- Stale leader signal
- Heat exhaustion
- Lost child located
- Food truck deployed
- Zone G approaching capacity
- Ambulance dispatched
- Missing pilgrim report

The HTML should be treated as the **visual and interaction specification**, not as the final production implementation.

---

# 3. Application Sitemap

```text
/                         Public landing page
/login                    Role-based authentication
/onboarding               Dindi group registration

/app/home                 Leader home
/app/emergency            One-tap emergency
/app/flag                 Zone alert / flag instructions
/app/tasks                Volunteer task list
/app/tasks/[id]           Volunteer task detail
/app/lost-found           Lost person workflow
/app/lost-found/scan      BLE-assisted scan
/app/profile              Leader/volunteer profile

/dashboard                Live operational map
/dashboard/alerts         Active alerts + dispatch
/dashboard/alerts/[id]    Alert detail
/dashboard/resources      Ambulances/trucks/beds/volunteer coverage
/dashboard/incidents      Full incident log
/dashboard/lost-found     Lost and found case board
/dashboard/connectivity  Cellular/BLE/SMS channel health
/dashboard/volunteers     Volunteer roster / assignment
/dashboard/settings      Zone boundaries, thresholds, users
```

---

# 4. Core Operational Flows

## Crowd monitoring

```text
Leader/volunteer observation
        ↓
zone state
        ↓
forecast
        ↓
capacity comparison
        ↓
SAFE / WARNING / DANGER
```

## Predicted breach

```text
Current observed zone state
        ↓
15-min forecast
        ↓
future density
        ↓
future crowd estimate
        ↓
zone capacity
        ↓
predicted breach
        ↓
zone:alert
        ↓
dashboard + relevant leader devices
```

The dashboard should visually distinguish:

- current danger
- predicted danger

The HTML prototype uses a separate predicted overlay.

## Emergency

```text
Reporter details
→ Emergency type
→ Location/details
→ Severity
→ Confirm
→ Incident created
→ zone coordinators notified
→ dispatch if necessary
```

Emergency types shown in the prototype:

- Medical
- Stampede / Crush
- Fire
- Missing Person
- Altercation
- Other

## Dispatch

Nearest resources may include:

- Ambulance
- Food truck
- Volunteer team

Dispatch should update resource state, incident/dispatch records, ETA, and real-time clients.

---

# 5. Connectivity Architecture

Preferred communications hierarchy:

```text
Cellular / Internet
        ↓ if unavailable
BLE mesh relay
        ↓ if unavailable
SMS fallback
```

Conceptually:

```text
Leader/Volunteer phone
        ↓
BLE mesh / cellular
        ↓
Gateway/backend
        ↓
Node API
        ↓
PostgreSQL
        ↓
Socket.io
        ↓
Dashboard + mobile users
```

A stale leader signal should appear as a connectivity/operational event.

---

# 6. BLE Mesh

Selected repository:

https://github.com/suhailtajshaik/react-native-ble-mesh

The repository supports BLE-based peer-to-peer communication with:

- end-to-end encryption
- multi-hop routing
- offline-first behaviour
- deduplication/routing
- connection quality
- React hooks
- Expo configuration
- BLE transport
- messaging/service abstractions

Installation path documented by the repository:

```bash
npx expo install react-native-ble-mesh react-native-ble-plx react-native-get-random-values
```

Then native build/prebuild as appropriate:

```bash
npx expo prebuild
npx expo run:ios
```

or Android.

Repository link:

https://github.com/suhailtajshaik/react-native-ble-mesh

### Architectural decision

BLE is primarily a **mobile concern**, not the main web-dashboard transport.

Recommended topology:

```text
Leader/Volunteer mobile app
        │
        │ BLE
        ▼
Nearby leader / relay
        │
        ├── Cellular/Internet
        ├── BLE relay to gateway
        └── SMS fallback
                 │
                 ▼
              Backend
                 │
                 ▼
            Dashboard
```

### Useful BLE message fields

```json
{
  "messageId": "uuid",
  "senderId": "leader-047",
  "zoneId": "F",
  "timestamp": "...",
  "sequence": 1234,
  "type": "CROWD_OBSERVATION",
  "ttl": 5,
  "payload": {
    "groupCount": 1847,
    "battery": 82
  }
}
```

Potential message types:

```text
CROWD_OBSERVATION
CONNECTIVITY_HEARTBEAT
EMERGENCY
ZONE_ALERT
DISPATCH
ACK
LOST_PERSON
FOUND_PERSON
SYNC_REQUEST
SYNC_RESPONSE
```

BLE packets should support:

- IDs
- sequence numbers
- TTL
- deduplication
- timestamps
- authentication
- replay protection

---

# 7. Mobile / Offline-First Strategy

The mobile app must continue operating during connectivity loss.

```text
User action
    ↓
Local persistence
    ↓
Try cellular
    ↓
If unavailable → BLE mesh
    ↓
If unavailable → queue for SMS
    ↓
Sync when connectivity returns
```

For PWA/web contexts, IndexedDB can be used. For the native React Native app, use suitable device-local persistence.

---

# 8. Frontend Stack

Recommended production frontend:

- Next.js 14+
- TypeScript
- React
- Tailwind CSS
- React-Leaflet
- OpenStreetMap
- NextAuth.js
- PWA/offline support
- IndexedDB where applicable

Deployment:

**Vercel**

Frontend responsibilities:

- landing page
- login
- leader/volunteer screens
- admin dashboard
- maps
- live zone states
- predicted breach overlays
- incident views
- resources
- dispatch UI
- connectivity UI
- settings
- WebSocket client

The frontend must not run the always-on predictive loop.

---

# 9. Backend Stack

## Node/API

Node.js service on Render.

Responsibilities:

- API
- auth-related server logic
- database access
- zone APIs
- leader APIs
- observation APIs
- incident APIs
- dispatch APIs
- resource APIs
- training-record APIs
- WebSocket integration

## Database

PostgreSQL + Prisma on Render.

PostgreSQL is the source of truth.

## Real-time

Socket.io on Render.

Potential events:

```text
zone:updated
zone:prediction
zone:alert
leader:online
leader:offline
leader:stale
incident:new
incident:updated
incident:resolved
dispatch:created
dispatch:updated
resource:updated
connectivity:updated
```

---

# 10. Predictive Worker

A dedicated Node.js background worker runs continuously on Render.

Responsibilities:

1. Read latest zone observations.
2. Aggregate/build model features.
3. Call FastAPI ML service.
4. Receive predicted Δ-density.
5. Reconstruct future density.
6. Convert to future crowd where needed.
7. Compare with zone safe capacity.
8. Create/update predicted breach.
9. Emit Socket.io events.
10. Trigger dispatch when policy requires.
11. Fall back to EWMA/trend logic if ML inference is unavailable.

The worker exists separately because this work must run on a schedule even if nobody is viewing the dashboard.

---

# 11. ML Inference Service

New service:

**Python + FastAPI + scikit-learn + joblib**

Deployment:

**Render**

The model artifact is:

```text
wari_delta_forecaster.joblib
```

The entire preprocessing + model pipeline is stored together.

Conceptual API:

```http
POST /predict
GET  /health
GET  /model-info
```

Conceptual request:

```json
{
  "...": "exact feature schema from metadata.json"
}
```

Conceptual response:

```json
{
  "predicted_delta_density_15": 0.084,
  "current_density": 0.731,
  "predicted_density_t_plus_15": 0.815
}
```

The actual production schema MUST match the saved `metadata.json`.

---

# 12. ML Artifact Choice

Chosen format:

**`.joblib`**

Final file:

```text
wari_delta_forecaster.joblib
```

Why:

- convenient for scikit-learn pipelines
- suitable for NumPy-heavy ML objects
- stores preprocessing and model together
- simple FastAPI loading
- avoids rebuilding encoders/scalers manually

Also save:

```text
metadata.json
```

Metadata should contain:

- model type
- target
- feature list
- numeric feature list
- categorical feature list
- hyperparameters
- training rows
- Python version
- NumPy version
- pandas version
- scikit-learn version
- joblib version
- artifact timestamp

---

# 13. Kaggle Dataset

Source:

https://www.kaggle.com/datasets/govindaramsriram/india-crowd-flow-dataset

Observed dataset:

```text
730 rows × 13 columns
```

Columns:

```text
Date
Time
Place
Crowd_Count (in Thousands)
Weather
Day_of_Week
Holiday
Event
Temperature (°C)
Week_of_Year
Special_Features
Region
Transportation_Type
```

Target was standardized to:

```text
crowd_count
```

Feature engineering produced:

```text
Place
Weather
Day_of_Week
Holiday
Event
temperature_c
Week_of_Year
Region
Transportation_Type
has_special_feature
special_feature_type
hour
minute
time_of_day
is_weekend
hour_sin
hour_cos
week_sin
week_cos
```

---

# 14. Kaggle Data Quality Observations

From the original analysis:

- 730 rows
- no duplicate rows
- `Special_Features` missing in 683/730 rows (93.56%)
- 8 places
- 4 weather categories
- 7 days of week
- 4 event classes
- 3 transportation classes

Original target statistics:

```text
mean ≈ 18,216.91
std  ≈ 11,219.94
min  = 500
max  = 50,000
```

---

# 15. Kaggle Model Comparison

Chronological train/test split was used.

Initial comparison:

| Model | MAE | RMSE | R² |
|---|---:|---:|---:|
| Linear Regression | 2397.38 | 3235.41 | 0.927209 |
| Gradient Boosting | 2472.92 | 3450.98 | 0.917186 |
| Extra Trees | 3357.94 | 4403.62 | 0.865153 |
| Random Forest | 4029.18 | 5153.91 | 0.815288 |
| Mean baseline | 9818.66 | 12018.10 | -0.004368 |

After feature reduction:

| Model | MAE | RMSE | R² |
|---|---:|---:|---:|
| Linear Regression | **2365.66** | **3201.51** | **0.928726** |
| Gradient Boosting | 2509.40 | 3459.73 | 0.916765 |
| Extra Trees | 3494.25 | 4517.07 | 0.858116 |
| Random Forest | 4001.47 | 5152.03 | 0.815423 |

### Kaggle conclusion

For pure regression on this dataset, **Linear Regression** performed best.

However, safety evaluation showed **Gradient Boosting** was better at identifying dangerous cases, so WariPlus moved toward Gradient Boosting.

---

# 16. Kaggle Safety Evaluation

Dataset-relative thresholds used only for benchmarking:

```text
Warning ≈ 25,848
Danger  ≈ 33,326
```

Linear Regression:

```text
Danger Precision = 84.62%
Danger Recall    = 64.71%
Danger F1        = 73.33%
```

Gradient Boosting:

```text
Danger Precision = 82.35%
Danger Recall    = 82.35%
Danger F1        = 82.35%
```

Therefore:

**Gradient Boosting was preferred for safety-oriented modelling.**

---

# 17. Kaggle Feature Importance / Ablation

The largest Linear Regression coefficients were dominated by **Place** and **Event**.

Examples:

```text
India Gate
Sanchi Stupa
Mecca Masjid
Taj Mahal
Red Fort
Qutub Minar
Gateway of India
Varanasi Ghats
```

Event effects were also strong:

```text
National Holiday
Festival
Cultural Event
Regular Day
```

Ablation:

| Feature Group | MAE | R² |
|---|---:|---:|
| Reduced Features | **2365.66** | **0.928726** |
| All Features | 2397.38 | 0.927209 |
| Place + Event + Weather + Temp | 2613.42 | 0.921531 |
| Place + Event | 2743.01 | 0.915928 |
| Weather + Temp + Event | 7695.64 | 0.355420 |
| Time Only | 9802.12 | -0.007134 |

Main empirical finding:

```text
Place + Event
    ↓
dominant signal
```

Weather/temperature:

```text
secondary useful signal
```

Time only:

```text
weak
```

---

# 18. Kaggle Calibration Values

Global median:

```text
17,198
```

## Place multipliers

```text
India Gate, Delhi             1.945430
Taj Mahal, Agra               1.317043
Gateway of India, Mumbai      1.158449
Varanasi Ghats, Varanasi      0.832771
Qutub Minar, Delhi            0.788289
Red Fort, Delhi               0.643156
Mecca Masjid, Hyderabad       0.524305
Sanchi Stupa, Madhya Pradesh  0.492208
```

## Weather multipliers

```text
Clear   1.088499
Cloudy  0.940400
Rainy   0.939528
Sunny   1.092104
```

## Day multipliers

```text
Friday     0.888970
Monday     0.990231
Saturday   1.114228
Sunday     0.990987
Thursday   1.023811
Tuesday    0.997383
Wednesday  0.960315
```

## Transportation multipliers

```text
Private  1.000988
Public   1.056286
Walking  0.949471
```

Transportation was therefore treated as minor context rather than a dominant driver.

---

# 19. High-Crowd Kaggle Tail

90th percentile:

```text
33326.5
```

73 observations were in this high-crowd tail.

Major combinations included:

```text
India Gate + National Holiday
India Gate + Festival
Taj Mahal + Festival
Taj Mahal + National Holiday
Gateway of India + National Holiday
```

This showed that extreme crowd behaviour is concentrated in particular Place × Event combinations.

---

# 20. Why Synthetic Wari Data Was Needed

The Kaggle dataset has useful contextual information but is not:

- Wari-specific
- minute-level
- zone-level
- route-progression aware
- suitable for direct 15-minute future forecasting

Therefore:

```text
Kaggle
  ↓
learn contextual relationships
  ↓
Wari-specific synthetic simulator
  ↓
minute-level temporal data
  ↓
forecasting model
```

The supplied architecture documentation also identifies this gap explicitly.

---

# 21. Research References Used

The user provided a large research bibliography. Important references include:

```text
https://onlinelibrary.wiley.com/doi/10.1155/2022/1990951
https://arxiv.org/pdf/2405.07419
https://www.researchgate.net/publication/382229316_A_Novel_Approach_for_Crowd_Analysis_and_Density_Estimation_by_Using_Machine_Learning_Techniques
https://arxiv.org/pdf/1903.07806
https://link.springer.com/chapter/10.1007/978-981-16-2712-5_36
https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8787568/
https://arxiv.org/pdf/2606.05185
https://ietresearch.onlinelibrary.wiley.com/doi/10.1049/ipr2.13328
https://link.springer.com/chapter/10.1007/978-981-15-0029-9_4
https://www.researchgate.net/publication/326463086_Pilgrim_Tracking_and_Location_Based_Services_Using_RFID_and_Wireless_Sensor_Networks
https://www.researchgate.net/publication/221907340_A_Case_Study_of_an_RFID-based_System_for_Pilgrims_Identification_and_Tracking
https://www.researchgate.net/publication/261377787_Hajj_crowd_management_and_navigation_system_People_tracking_and_location_based_services_via_integrated_mobile_and_RFID_systems
https://onlinelibrary.wiley.com/doi/abs/10.1002/pa.2534
https://www.researchgate.net/publication/261213064_RFID_applications_in_Hajj_management_system
https://www.ijfmr.com/papers/2025/2/43399.pdf
https://www.researchgate.net/publication/391804729_Specifying_the_Effective_Use_of_Artificial_Intelligence_for_Crowd_Management_in_Prayag_Maha_Kumbh_Mela
https://ijsdr.org/papers/IJSDR2602001.pdf
https://ijarsct.co.in/Paper34601.pdf
https://www.ijsat.org/papers/2025/1/1880.pdf
https://www.ijprems.com/ijprems-paper/bharatkumbh-a-smart-android-application-for-kumbh-mela-management
https://communities.sas.com/t5/SAS-Communities-Library/Maha-Kumbh-2025-How-AI-Driven-Data-Analytics-Bridges/ta-p/957292
https://arxiv.org/pdf/2502.03120
https://papers.ssrn.com/sol3/papers.cfm?abstract_id=6428398
https://pmc.ncbi.nlm.nih.gov/articles/PMC7349184/
https://journals.stmjournals.com/article/article=2026/view=247728/
https://www.researchgate.net/publication/304489372_Performance_Analysis_of_Bluetooth_Low_Energy_Mesh_Routing_Algorithm_in_Case_of_Disaster_Prediction
https://www.mdpi.com/1424-8220/23/4/1826
https://www.nature.com/articles/s41598-025-95048-0
https://www.aimsciences.org/article/doi/10.3934/jimo.2021007
https://www.sciencedirect.com/science/article/pii/S0305054814003001
https://www.sciencedirect.com/science/article/pii/S0305054823001788
https://www.researchgate.net/publication/397033962_Ambulance_routing_optimization_based_on_emergency_medical_service_availability
https://arxiv.org/html/2505.03979v1
https://arxiv.org/pdf/2001.05288
https://www.mdpi.com/2227-7390/12/13/1978
https://www.mdpi.com/2076-3417/14/11/4482
https://www.tandfonline.com/doi/full/10.1080/27690911.2023.2252980
https://www.sciencedirect.com/science/article/abs/pii/S1366554523001771
https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6001955/
https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10138234/
https://www.researchgate.net/publication/221270240_Cultural_difference_and_mobile_phone_interface_design_Icon_recognition_according_to_level_of_abstraction
https://www.researchgate.net/publication/254004140_Mobile_interface_design_for_low-literacy_populations
https://link.springer.com/chapter/10.1007/978-3-319-40093-8_41
https://www.microsoft.com/en-us/research/publication/designing-mobile-interfaces-for-novice-and-low-literacy-users/
https://www.researchgate.net/publication/330572788_The_talking_book_participatory_design_of_an_icon-based_user_interface_for_rural_people_with_low_literacy
https://www.researchgate.net/publication/277620615_User_Interface_Design_for_Low-literate_and_Novice_Users_Past_Present_and_Future
https://dl.acm.org/doi/10.1145/3449210
https://www.mdpi.com/1424-8220/22/14/5270
https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8838238/
https://arxiv.org/html/2405.16683
https://www.jetir.org/papers/JETIR2105418.pdf
https://www.nature.com/articles/s41598-023-31148-z
https://www.frontiersin.org/journals/public-health/articles/10.3389/fpubh.2025.1555735/full
https://www.researchgate.net/publication/327716728_Risk_management_strategies_to_avoid_stampede_at_Mass_gatherings
https://www.sciencedirect.com/science/article/pii/S2666449622000664
https://www.researchgate.net/publication/336196189_Stampede_Events_and_Strategies_for_Crowd_Management
https://pubmed.ncbi.nlm.nih.gov/25783442/
https://www.researchgate.net/publication/273785683_Water_Sanitation_and_Hygiene_at_the_World's_Largest_Mass_Gathering
https://www.thelancet.com/journals/lancet/article/PIIS0140-6736(19)30501-X/fulltext
https://www.sciencedirect.com/science/article/pii/S3050456225000057
https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4404264/
https://link.springer.com/article/10.1186/s41043-026-01253-6
https://link.springer.com/chapter/10.1007/978-3-319-89935-0_21
https://www.researchgate.net/publication/295103066_Crowdtasking_-_A_New_Concept_for_Volunteer_Management_in_Disaster_Relief
https://arxiv.org/pdf/2604.09218
https://www.wineme.uni-siegen.de/paper/2016/2016_Ludwigetal_SituatedCrowdsourcingPublicDisplay_IJHCS.pdf
https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11679363/
https://www.researchgate.net/publication/380908572_A_Comprehensive_Review_of_Progressive_Web_Apps_Bridging_the_Gap_Between_Web_and_Native_Experiences
https://www.researchgate.net/publication/393910615_Offline-First_Mobile_Architecture_Enhancing_Usability_and_Resilience_in_Mobile_Systems
https://www.researchgate.net/publication/394517782_Implementing_Offline-First_Web_Apps_for_Remote_Healthcare_Monitoring
https://www.academia.edu/7135716/SMS_BASED_DISASTER_ALERT_SYSTEM_IN_DEVELOPING_COUNTRIES_A_USABILITY_ANALYSIS
https://www.itu.int/hub/2023/03/early-warning-systems-for-all-by-2027/
https://dl.acm.org/doi/10.1145/3680127.3680144
https://www.sciencedirect.com/science/article/abs/pii/S0378720621000288
```

Most directly used during the modelling discussion:

### Crowd movement/density

https://arxiv.org/pdf/1903.07806

Used to motivate:

- crowd density as a physical state,
- movement/velocity relationship,
- sequential movement features.

### Short-horizon mass-gathering forecasting

https://arxiv.org/pdf/2606.05185

Used to motivate:

- current density
- mean velocity
- time-of-day
- event phase
- zone metadata
- adjacent-zone density
- anomaly-like state variables
- gradient-boosted forecasting

---

# 22. Official Wari Operational Reference

Current Solapur Rural Police reference:

https://www.solapurpolice.gov.in/ashadhi-wari

The current page exposes:

- live GPS location of Dnyaneshwar Maharaj Palkhi
- live GPS location of Tukaram Maharaj Palkhi
- Dindi start/end locations
- Palkhi route
- next halt

This supports using **route progress / Palkhi position** as an operational model feature.

---

# 23. Synthetic Wari Dataset

Final simulation window:

```text
15 July 2026 → 30 July 2026
```

Resolution:

```text
1 minute
```

Zones:

```text
A — Alandi Origin
B — Pune Corridor
C — Pune–Saswad Corridor
D — Saswad–Jejuri Corridor
E — Jejuri–Lonand Halt
F — Lonand–Phaltan Corridor
G — Phaltan–Natepute Corridor
H — Natepute–Pandharpur Convergence
```

These are **WariPlus operational simulation zones**, not claimed official police administrative boundaries.

Raw zone-minute size:

```text
16 days × 1,440 minutes × 8 zones
= 184,320 observations
```

Final forecasting table after temporal edge handling was approximately:

```text
184,080 rows
```

---

# 24. Synthetic Dataset Structure

The simulator contains:

## Route/zone

```text
timestamp
route_day
zone
zone_name
zone_archetype
zone_area_m2
safe_capacity_assumption
palkhi_wave
route_completion
is_destination_zone
destination_pressure
```

## Environment

```text
weather
temperature_c
day_of_week
```

## Event

```text
event
schedule_phase
```

## Hidden true state

```text
true_crowd_count
crowd_density_per_m2
```

## Observable state

```text
observed_crowd_count
observed_density_per_m2
reporting_coverage
estimated_group_size
leader_ping_count
```

## Flow/movement

```text
inflow_per_min
outflow_per_min
mean_velocity_mps
```

## Temporal features

```text
observed_crowd_lag_1min
observed_crowd_lag_5min
observed_crowd_lag_10min
observed_crowd_lag_15min

observed_density_lag_1min
observed_density_lag_5min
observed_density_lag_10min
observed_density_lag_15min

observed_density_roll_mean_5min
observed_density_roll_mean_15min
observed_density_roll_std_15min

observed_density_change_1min
observed_density_change_5min
observed_density_slope_5min

observed_crowd_change_1min
observed_crowd_change_5min
observed_flow_rate_5min
```

## Spatial

```text
observed_adjacent_density_avg
```

## Anomaly

```text
observed_anomaly_score
```

## Forecast targets

```text
target_density_t_plus_15
target_crowd_t_plus_15
delta_density_15
```

---

# 25. Synthetic Data Validation

The generator was iterated several times.

Initial generators produced static/capacity-saturated zones. Those were rejected before training.

The corrected simulator produced a moving crowd wave.

Peak-day validation:

```text
A → day 0
B → day 2
C → day 4
D → day 6
E → day 8
F → day 11
G → day 13
H → day 15
```

This confirmed route progression:

```text
A → B → C → D → E → F → G → H
```

Other validation checks:

- true vs observed crowd follows the same broad trajectory
- density distribution is broad
- density increases as movement velocity falls
- adjacent-zone influence exists
- current vs +15-minute density has strong but imperfect correlation

Current → +15-minute density correlation after refinement:

```text
0.9873
```

Persistence baseline:

```text
MAE  ≈ 0.02477
RMSE ≈ 0.03205
```

---

# 26. Observation Model

The synthetic data deliberately separates:

```text
TRUE STATE
    ↓
observation coverage/noise
    ↓
OBSERVED STATE
```

The model should never receive:

```text
true_crowd_count
crowd_density_per_m2
```

as input during production forecasting.

Those variables are hidden ground truth and are used to construct the target.

Production inputs must be based on what WariPlus could actually observe from leader/volunteer telemetry.

---

# 27. Absolute Future-Density Forecasting Experiment

First Wari model predicted:

```text
density(t+15)
```

directly.

It initially achieved respectable average numerical performance, but its safety behaviour was unacceptable.

Updated final-test performance for the direct-density Gradient Boosting approach:

```text
MAE       0.038118
RMSE      0.063189
R²        0.932571
```

Capacity breach:

```text
Precision  96.30%
Recall       1.74%
F1           3.42%
```

The failure was strongly concentrated in Zone H during late-route convergence.

Therefore direct density prediction was not accepted as the final WariPlus formulation.

---

# 28. Why the Δ-density Formulation Was Chosen

Instead of:

```text
X(t) → density(t+15)
```

we use:

```text
X(t) → Δdensity(t → t+15)
```

Then:

```text
predicted_future_density =
    observed_density_now +
    predicted_delta_density
```

This directly models **crowd buildup or dispersal**.

It also gives a useful operational signal:

```text
large positive Δdensity
        ↓
rapidly worsening crowd state
```

---

# 29. Final WariPlus ML Model

Model:

**GradientBoostingRegressor**

Final prototype parameters:

```text
n_estimators = 300
learning_rate = 0.04
max_depth = 3
min_samples_leaf = 5
random_state = 42
```

Final test:

```text
MAE  = 0.027885 people/m²
RMSE = 0.037709 people/m²
R²   = 0.975986
```

Capacity-breach evaluation:

```text
Precision = 99.51%
Recall    = 75.13%
F1        = 85.62%
```

---

# 30. Zone-Level Safety Results

Final Δ-density model:

```text
Zone G
Actual breaches:    104
Predicted breaches:  76
Recall:             62.50%
Precision:          85.53%

Zone H
Actual breaches:    2879
Predicted breaches: 2176
Recall:             75.58%
Precision:          100%
```

Zones A–F had zero breaches in the evaluated final test period.

The remaining issue is false negatives, not excessive false alarms.

Therefore the final architecture should separate:

1. **forecasting**
2. **safety/risk decision logic**

rather than relying on the regression score alone.

---

# 31. Recommended Production Safety Engine

```text
Current observed density
        +
Predicted Δdensity
        ↓
Predicted future density
        ↓
Predicted future crowd
        ↓
Zone safe capacity
        +
Current slope
        +
Velocity
        +
Neighbour pressure
        ↓
SAFE / WARNING / DANGER
```

The zone's `safeCapacityThreshold` must be configurable.

The synthetic capacity values are simulation assumptions and are not real certified Wari capacities.

---

# 32. Model Features

The final model was designed around observable state plus operational context.

Core feature groups:

### Current state

```text
observed_crowd_count
observed_density_per_m2
```

### Recent changes

```text
observed_crowd_change_1min
observed_crowd_change_5min
observed_flow_rate_5min
```

### History

```text
observed_crowd_lag_1min
observed_crowd_lag_5min
observed_crowd_lag_10min
observed_crowd_lag_15min

observed_density_lag_1min
observed_density_lag_5min
observed_density_lag_10min
observed_density_lag_15min
```

### Rolling

```text
observed_density_roll_mean_5min
observed_density_roll_mean_15min
observed_density_roll_std_15min
observed_density_slope_5min
```

### Movement

```text
mean_velocity_mps
```

### Spatial

```text
observed_adjacent_density_avg
zone_area_m2
safe_capacity_assumption
```

### Route/context

```text
zone
zone_archetype
event
schedule_phase
palkhi_wave
route_day
route_completion
is_destination_zone
destination_pressure
palkhi_wave_change_5min
palkhi_wave_change_15min
```

### Environment

```text
weather
temperature_c
day_of_week
hour
minute
hour_sin
hour_cos
```

### Sensor quality

```text
reporting_coverage
leader_ping_count
coverage_corrected_density
observed_anomaly_score
```

The exact final production list must be obtained from `metadata.json`.

---

# 33. Persistence and Trend Baselines

Two baselines were used:

## Persistence

```text
future density = current density
```

## Trend

```text
future density =
current density + recent 5-min slope × 15
```

Trend baseline on the final test evaluation:

```text
MAE  ≈ 0.092419
RMSE ≈ 0.121868
R²   ≈ 0.749190
```

The final Δ-density ML model substantially outperformed these baselines.

---

# 34. Production Model Artifact

Expected files:

```text
models/
├── wari_delta_forecaster.joblib
└── metadata.json
```

Synthetic data:

```text
data/
└── wari_synthetic_forecasting_dataset.csv
```

In Google Colab these were created under:

```text
/content/wari_model/
/content/wari_synthetic_output/
```

The user downloaded them locally to the Mac.

---

# 35. Database Direction

Current documented addition:

```prisma
model TrainingRecord {
  id            String   @id @default(cuid())
  zoneId        String
  timestamp     DateTime
  weather       String
  event         String
  temperature   Float
  actualDensity Float
  source        DataSource // KAGGLE | SYNTHETIC | REAL_PING
}
```

Zone should contain:

```prisma
safeCapacityThreshold Float
```

Likely broader entities:

```text
User
Leader
Volunteer
Dindi
Zone
LeaderPing
CrowdObservation
Prediction
Incident
Dispatch
Resource
LostFoundCase
ConnectivityEvent
TrainingRecord
```

---

# 36. Real-Data Retraining Plan

Initial training:

```text
Kaggle
+
Synthetic Wari
```

Then gradually add:

```text
REAL_PING
```

Training source labels:

```text
KAGGLE
SYNTHETIC
REAL_PING
```

Long-term strategy:

```text
synthetic-heavy
      ↓
synthetic + real
      ↓
real-dominated
      ↓
Wari-specific production model
```

Retraining can eventually become scheduled/nightly during an active Wari.

---

# 37. End-to-End Prediction Flow

```text
Leader / volunteer observations
        ↓
Node API
        ↓
PostgreSQL
        ↓
Predictive Worker
        ↓
Feature aggregation
        ↓
FastAPI /predict
        ↓
joblib pipeline
        ↓
predicted Δdensity
        ↓
future density
        ↓
future crowd
        ↓
capacity/risk engine
        ↓
Socket.io zone:alert
        ├── Admin dashboard
        └── Leader/volunteer devices
```

Fallback:

```text
ML service unavailable
        ↓
EWMA / trend fallback
```

---

# 38. Frontend ↔ Backend ↔ ML ↔ BLE Relationship

```text
                  ┌─────────────────┐
                  │ Next.js / Vercel│
                  │ Admin Dashboard │
                  └────────┬────────┘
                           │ HTTPS/WSS
                           ▼
                  ┌─────────────────┐
                  │ Node API Render │
                  └────────┬────────┘
                           │
              ┌────────────┼────────────┐
              ▼            ▼            ▼
         PostgreSQL     Socket.io    Worker
              │                         │
              │                         ▼
              │                  FastAPI ML
              │                         │
              │                         ▼
              │               joblib Gradient Boost
              │                         │
              └─────────────────────────┘


             React Native Leader/Volunteer
                        │
             ┌──────────┼──────────┐
             │          │          │
          Cellular    BLE Mesh    SMS
             │          │          │
             └──────────┼──────────┘
                        ▼
                   Node API
```

---

# 39. Suggested Repository Layout

```text
WariPlus/
│
├── apps/
│   ├── dashboard/
│   └── mobile/
│
├── services/
│   ├── api/
│   ├── worker/
│   └── ml-service/
│       ├── model/
│       │   ├── wari_delta_forecaster.joblib
│       │   └── metadata.json
│       ├── main.py
│       └── requirements.txt
│
├── packages/
│   ├── shared-types/
│   ├── event-contracts/
│   ├── validation/
│   └── ui/
│
├── prisma/
│   └── schema.prisma
│
├── data/
│   └── wari_synthetic_forecasting_dataset.csv
│
├── docs/
│   ├── MASTER_CONTEXT.md
│   ├── architecture.md
│   ├── api.md
│   ├── ble-mesh.md
│   ├── ml.md
│   └── demo.md
│
├── AGENTS.md
├── README.md
├── package.json
└── .env.example
```

---

# 40. Environment Variables

Conceptually:

```text
DATABASE_URL=
NEXTAUTH_SECRET=

NEXT_PUBLIC_API_URL=
API_BASE_URL=

SOCKET_URL=

ML_SERVICE_URL=

SMS_GATEWAY_URL=
SMS_GATEWAY_TOKEN=
```

Never commit secrets.

---

# 41. Deployment

## Vercel

```text
Next.js frontend
```

## Render

```text
Node API
Node predictive worker
FastAPI ML service
PostgreSQL
Socket.io
```

## Mobile

```text
React Native / Expo
BLE mesh
offline storage
```

---

# 42. Free/Freemium Constraint

The project should stay on free/open tooling wherever possible.

Core components:

```text
Next.js
TypeScript
Tailwind
React
React Native / Expo
Node.js
PostgreSQL
Prisma
FastAPI
scikit-learn
joblib
Socket.io
React-Leaflet
OpenStreetMap
NextAuth.js
react-native-ble-mesh
react-native-ble-plx
```

SMS should use a free/testing/simulated gateway for the hackathon unless a real gateway is already available.

---

# 43. Local Mac Tooling Status

At the time checked:

```text
Git                2.50.1
Node.js             26.7.0
npm                 11.19.0
Python              3.14.3
pip                 26.0
PostgreSQL client   15.19
Homebrew            6.0.20
Antigravity CLI     1.1.22
curl                8.7.1
```

Not installed / not available at that time:

```text
pnpm
Docker
Java
Vercel CLI
Bun
Yarn
```

GitHub CLI was also not confirmed by the terminal output.

The user indicated most requirements were already installed and that **pnpm was causing problems**, so npm should remain acceptable unless a project component genuinely requires pnpm.

---

# 44. Coding-Agent Setup

The user plans to use:

## Antigravity CLI

```text
1.1.22
```

## Antigravity IDE

Graphical development environment.

## GitHub

Version control / repository.

---

# 45. Selected Agent Repositories

## Superpowers

https://github.com/obra/superpowers

Purpose:

- structured brainstorming
- requirement clarification
- design before implementation
- implementation planning
- TDD
- YAGNI
- DRY
- subagent-driven development
- verification/review

MIT licensed.

## Addy Osmani Agent Skills

https://github.com/addyosmani/agent-skills

Production-oriented Markdown skills.

Antigravity CLI installation supported:

```bash
agy plugin install https://github.com/addyosmani/agent-skills.git
```

or:

```bash
git clone https://github.com/addyosmani/agent-skills.git
agy plugin install ./agent-skills
```

The skills repository includes workflows such as:

- spec-driven development
- code review and quality
- test-driven development
- requirements interrogation
- implementation verification

---

# 46. Recommended Agent Roles

## Architecture/Product agent

Own:

- PRD
- system architecture
- API contracts
- event contracts
- security boundaries

## Frontend agent

Own:

- Next.js
- TypeScript
- Tailwind
- dashboard
- map
- alerts
- localization
- HTML → React migration

## Mobile/BLE agent

Own:

- React Native
- Expo
- BLE mesh
- offline queue
- relay
- sync
- native permissions
- connectivity state

## Backend agent

Own:

- Node API
- Prisma
- PostgreSQL
- Socket.io
- incidents
- dispatch
- auth
- data validation

## ML agent

Own:

- feature schema
- model serving
- artifact loading
- inference
- validation
- retraining interface

## QA/Security agent

Own:

- unit tests
- integration tests
- API tests
- BLE tests
- offline tests
- security tests
- end-to-end testing
- failure-mode testing

---

# 47. Recommended Agent Execution Order

```text
1. Brainstorm/spec
2. Requirements interrogation
3. Architecture
4. Frontend
5. Backend/data
6. Mobile/BLE
7. ML integration
8. Integration
9. QA/security
10. Final code review
```

Use small, independently verifiable tasks.

Do not ask one agent to build the entire system in one uncontrolled pass.

---

# 48. Hackathon Demo

Recommended demo story:

### Start

A leader is active in a zone.

### Build-up

```text
observed density
      ↓
rising slope
      ↓
neighbouring zone pressure
      ↓
Palkhi approaching
      ↓
ML predicts +15-minute buildup
```

### Safety event

```text
Zone G/H
      ↓
future crowd crosses capacity
      ↓
Predicted Breach
```

Dashboard:

- predicted-danger overlay
- time-to-breach
- incident update
- connectivity health
- nearest resources

Leader app:

```text
zone:alert
   ↓
flag/instruction screen
```

Dispatch:

```text
nearest resource
   ↓
Dispatch
   ↓
status update
```

Connectivity:

```text
cellular off
   ↓
BLE mesh relay
   ↓
gateway receives message
   ↓
backend
   ↓
dashboard updates
```

---

# 49. Important Scientific Limitations

Do not claim:

- "92% accurate" from R²
- real-Wari accuracy from Kaggle
- official Wari capacity numbers from synthetic configuration
- field validation from synthetic data
- 75.13% breach recall as real-world safety performance

Correct framing:

> The Kaggle dataset provided contextual crowd-behaviour relationships. Those relationships were used to construct a Wari-specific synthetic minute-level forecasting environment. Gradient Boosting Δ-density forecasting then demonstrated strong prototype performance on that synthetic environment. Real Wari observations are required for field validation and subsequent model retraining.

---

# 50. Final Decision Log

## Model

**Gradient Boosting Δ-density** is the chosen prototype forecasting formulation.

## Target

```text
delta_density_15
```

reconstructed to future density.

## Primary physical state

Crowd **density**, not headcount alone.

## Safety

Separate forecast from safety/risk decision.

## BLE

React Native mobile mesh; dashboard consumes backend connectivity state.

## Backend

Separate Node worker and Python ML service.

## Database

PostgreSQL + Prisma.

## Realtime

Socket.io.

## Frontend

Next.js + TypeScript + Tailwind on Vercel.

## Deployment

Vercel frontend + Render backend/worker/ML/Postgres.

## Model serialization

`.joblib`.

## Synthetic data

Keep as development/training asset; progressively replace synthetic contribution with real Wari observations.

## HTML

Preserve the complete functional/UI intent while rebuilding it into the production frontend.

---

# 51. Immediate Remaining Work

The ML research phase is at a usable prototype milestone.

Next implementation order:

```text
1. Create GitHub WariPlus repository
2. Add this MASTER_CONTEXT.md
3. Add original HTML prototype
4. Create monorepo/app structure
5. Implement shared types/events
6. Implement Prisma schema
7. Implement Node API
8. Implement Socket.io events
9. Implement ML FastAPI service
10. Add wari_delta_forecaster.joblib + metadata.json
11. Implement predictive worker
12. Rebuild HTML into Next.js components
13. Implement mobile leader/volunteer app
14. Integrate BLE mesh
15. Implement offline sync
16. Implement emergency/dispatch workflows
17. Implement predicted breach UI
18. Test end-to-end
19. Deploy Vercel + Render
20. Run the complete hackathon demo
```

---

# 52. Final Architecture in One Diagram

```text
                         WariPlus Users
                              │
             ┌────────────────┴────────────────┐
             │                                 │
             ▼                                 ▼
     Admin Dashboard                  Leader/Volunteer App
       Next.js/Vercel                 React Native/Expo
             │                                 │
          HTTPS/WSS                    Cellular/BLE/SMS
             │                                 │
             └──────────────┬──────────────────┘
                            ▼
                     Node API / Render
                            │
               ┌────────────┼──────────────┐
               ▼            ▼              ▼
          PostgreSQL     Socket.io      Predictive Worker
             Prisma                         │
                                            ▼
                                     FastAPI ML Service
                                            │
                                            ▼
                                  joblib Gradient Boosting
                                            │
                                            ▼
                                  predicted Δ-density
                                            │
                                            ▼
                                   future density
                                            │
                                            ▼
                                     capacity engine
                                            │
                               ┌────────────┼────────────┐
                               ▼            ▼            ▼
                             SAFE        WARNING       DANGER
                                                         │
                                                         ▼
                                               alerts / dispatch
```

---

# 53. Core Mental Model

The entire system should be thought of as:

```text
SENSE
  ↓
OBSERVE
  ↓
AGGREGATE
  ↓
PREDICT
  ↓
DECIDE
  ↓
ALERT
  ↓
DISPATCH
  ↓
SYNC
  ↓
LEARN
```

with connectivity resilience:

```text
Internet
   ↓
BLE mesh
   ↓
SMS
```

and ML evolution:

```text
Kaggle
   ↓
Synthetic Wari
   ↓
Real Wari pings
   ↓
Wari-specific model
```

This file is the master project context. When an AI coding agent starts work, it should read this document first and then inspect the actual repository/code before making changes.
