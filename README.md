# WariPlus

Crowd-management and emergency-response platform for the Pandharpur / Ashadhi Wari — a multi-week, single-direction pilgrimage procession across roughly 250 km of Maharashtra, walked by hundreds of thousands of Warkaris in organized groups called Dindis.

WariPlus gives a control room live visibility into crowd density along the route, forecasts dangerous buildups 15 minutes ahead, and gives Dindi leaders in the field a way to report observations and emergencies even when there is no cellular signal.

The system is built around one sentence: **sense, predict, decide, and act faster than a crowd can turn dangerous — and keep working when the network doesn't.**

---

## Contents

- [What this is](#what-this-is)
- [System architecture](#system-architecture)
- [Core operational loop](#core-operational-loop)
- [The prediction model](#the-prediction-model)
- [Connectivity and BLE mesh](#connectivity-and-ble-mesh)
- [Repository layout](#repository-layout)
- [Design system](#design-system)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Mobile app builds](#mobile-app-builds)
- [Testing](#testing)
- [Deployment](#deployment)
- [Known limitations and open follow-ups](#known-limitations-and-open-follow-ups)
- [Further reading](#further-reading)

---

## What this is

Three groups of people use WariPlus, each through a different surface:

| Role | Surface | What they do |
|---|---|---|
| Control room (police, NGO coordinators) | Web dashboard | Watch zone density and forecasts on a live map, manage incidents, dispatch ambulances/food trucks/volunteer teams, monitor connectivity health |
| Dindi leaders | Mobile app (Expo / React Native) | Report crowd observations, raise emergencies with one hold-to-confirm gesture, receive zone alerts, relay data over Bluetooth mesh when offline |
| Volunteers | Mobile app | Accept and complete field tasks (water distribution, crowd-flow direction) dispatched from the control room |

The defining constraint is that this happens outdoors, over a moving 250 km route, in monsoon season, with cellular coverage that comes and goes. Nothing in the design assumes a leader's phone is always connected.

## System architecture

```mermaid
flowchart LR
    subgraph Clients
        Dash["Control Room Dashboard<br/>(Next.js, browser)"]
        Mobile["Dindi Leader App<br/>(Expo / React Native)"]
    end

    subgraph Vercel
        Dash
    end

    subgraph Render
        API["Node API<br/>(Express + Prisma)"]
        Worker["Predictive Worker<br/>(Node, 60s tick)"]
        ML["ML Inference Service<br/>(FastAPI + scikit-learn)"]
        DB[("PostgreSQL")]
        Socket["Socket.io"]
    end

    Dash -- "HTTPS / WSS" --> API
    Dash -- "WSS" --> Socket
    Mobile -- "HTTPS (when online)" --> API
    Mobile -- "BLE mesh (when offline)" --> Mobile

    API --> DB
    API --> Socket
    Worker --> DB
    Worker -- "POST /predict" --> ML
    Worker -- "broadcast via" --> API
    Socket -. "zone:update / zone:alert / incident:new" .-> Dash
    Socket -. "zone:alert" .-> Mobile
```

The dashboard is a stateless Next.js app on Vercel. Everything with persistent state or a continuous loop — the API, the predictive worker, the ML service, and Postgres — runs on Render. The worker is a separate long-running process rather than a request handler because prediction has to keep running on a schedule even when nobody has the dashboard open.

## Core operational loop

The whole system follows one repeating cycle:

```mermaid
flowchart TD
    A[SENSE<br/>leader observations] --> B[OBSERVE<br/>zone state]
    B --> C[AGGREGATE<br/>feature construction]
    C --> D[PREDICT<br/>15-min forecast]
    D --> E[DECIDE<br/>safety engine]
    E --> F[ALERT<br/>Socket.io events]
    F --> G[DISPATCH<br/>resources]
    G --> H[SYNC<br/>offline queues catch up]
    H --> I[LEARN<br/>retrain on real data]
    I -.-> C
```

Concretely, the predictive worker's tick every 60 seconds:

```mermaid
sequenceDiagram
    participant W as Predictive Worker
    participant DB as PostgreSQL
    participant ML as FastAPI /predict
    participant API as Node API
    participant D as Dashboard

    loop every 60s, per active zone
        W->>DB: read recent CrowdObservations
        W->>W: build lags, rolling means, slope, velocity, route-progress features
        W->>ML: POST /predict (feature vector)
        ML-->>W: predicted_delta_density_15
        W->>W: predicted_density = observed + delta
        W->>W: evaluate SAFE / WARNING / DANGER against zone capacity
        W->>DB: persist Prediction row
        W->>API: POST /internal/broadcast (zone:prediction)
        alt status changed to WARNING or DANGER
            W->>API: POST /internal/broadcast (zone:alert)
            API->>D: emit zone:alert over Socket.io
        end
    end
```

If the ML service is unreachable, the worker falls back to an EWMA/trend calculation rather than stalling — a degraded forecast is better than no forecast, and the fallback is explicit in the data (`Prediction.confidence = EWMA_FALLBACK`) rather than silently indistinguishable from a real model output.

## The prediction model

The forecasting problem sounds simple — predict crowd density 15 minutes from now — but two earlier framings of it were tried and rejected before the current one:

1. **Predicting absolute future density directly.** This scored well on average error, but its recall on actual capacity breaches was 1.74 percent — it missed almost every dangerous event, concentrated in the highest-stakes zone near Pandharpur. A model that looks accurate on paper but fails exactly when it matters is not acceptable for a safety system.
2. **The current approach: predicting the *change* in density (Δdensity), then reconstructing the future value.**

```
predicted_future_density = observed_density_now + predicted_delta_density_15
```

This reframing directly models whether a crowd is building up or dispersing, which is the operationally meaningful question. It moved capacity-breach recall from 1.74 percent to 75.13 percent at 99.51 percent precision — the system now finds three out of four real dangerous events, and almost never cries wolf.

Data lineage runs through three stages, tracked per-row via a `source` field (`KAGGLE | SYNTHETIC | REAL_PING`) so retraining can shift weight from synthetic to real data without changing the pipeline:

```mermaid
flowchart LR
    K["Kaggle: India Crowd Flow<br/>730 rows, daily, 8 landmarks"] -->|"learn weather / event / holiday ratios"| S
    S["Synthetic Wari Generator<br/>~184,000 rows, 1-min resolution,<br/>8 route zones, 16-day window"] -->|"train"| M
    R["Real Leader Pings<br/>(grows during a live Wari)"] -->|"blend in, retrain nightly"| M
    M["GradientBoostingRegressor<br/>predicts delta_density_15"]
```

The synthetic generator does not invent numbers arbitrarily: event multipliers and weather multipliers are fit from the real Kaggle dataset's own ratios (e.g. how much more crowded a festival day is than a regular day), then applied to a Wari-specific zone/route structure that Kaggle has no equivalent for. Model metrics on the synthetic evaluation set (MAE 0.0279 people/m², R² 0.976) are explicitly documented as synthetic-environment performance, not field-validated real-world accuracy — the honest framing carried through the codebase is that real leader-ping data is required before any of this is a certified safety number.

The model artifact (`wari_delta_forecaster.joblib`) bundles preprocessing and the regressor together, so the API surface between the worker and the ML service is a flat feature dictionary — the worker never needs to know about encoders or scalers.

## Connectivity and BLE mesh

A leader's phone tries three channels in order, falling back only when the previous one is unavailable:

```mermaid
flowchart TD
    A[Cellular / Internet] -->|unavailable| B[BLE Mesh Relay]
    B -->|unavailable| C[SMS Fallback]
    C --> D[Gateway / Backend]
    A --> D
    B -->|via a peer that has connectivity| D
```

The mobile app wraps `react-native-ble-mesh` behind a single translation seam (`apps/mobile/src/ble/`) so the rest of the app never touches the mesh library directly. Only five message types are in scope — `CROWD_OBSERVATION`, `ZONE_ALERT`, `EMERGENCY`, `DISPATCH`, `ACK` — deliberately excluding the library's file-transfer, channel, and panic-wipe features, which this application does not need.

Outbound messages are queued locally (AsyncStorage) with two independent status flags — `meshAcked` (a nearby peer confirmed receipt over Bluetooth) and `serverSynced` (the message reached the API) — because these are genuinely different events that can happen in either order or not at all.

```mermaid
sequenceDiagram
    participant L1 as Leader A (offline)
    participant L2 as Leader B (has signal)
    participant API as Node API
    participant D as Dashboard

    L1->>L1: hold-to-confirm emergency report
    L1->>L1: queue message (serverSynced=false)
    L1--)L2: broadcast over BLE mesh
    L2->>L2: receive, re-queue for relay
    Note over L2: connectivity restored
    L2->>API: POST /incidents/ble-sync (batch)
    API->>API: dedupe by bleMessageId
    API->>D: emit incident:new over Socket.io
    API--)L2: 200 OK
    L2->>L2: mark serverSynced=true
```

## Repository layout

```
wariplus/
├── apps/
│   ├── dashboard/        Next.js control-room web app (Vercel)
│   └── mobile/           Expo / React Native Dindi-leader app
│
├── services/
│   ├── api/              Express + Prisma + Socket.io gateway (Render)
│   ├── worker/           Predictive worker, 60s tick loop (Render)
│   └── ml-service/       FastAPI inference service (Render)
│
├── packages/
│   ├── shared-types/     Cross-service TypeScript contracts
│   ├── event-contracts/  Socket.io event names and payload types
│   ├── design-tokens/    Ember Atelier color / type / spacing / radius tokens
│   └── i18n/             English / Marathi dictionaries and hooks
│
├── prisma/               Database schema, migrations, seed script
├── docs/                 PRD, master context, technical architecture, design spec
└── render.yaml           Render service definitions (API, worker, ML, Postgres)
```

Ownership follows this layout: each top-level directory under `apps/`, `services/`, and `packages/` is treated as one team's territory (see `AGENTS.md` for the full contract every contributor — human or agent — follows), so a change to the mobile app should never need to touch `services/api` internals, and vice versa. Shared concepts (event names, request/response shapes, design tokens) live in `packages/` precisely so no two parts of the system quietly invent two different versions of the same idea.

## Design system

The visual language is called **Ember Atelier** — full specification in `docs/design.md`. It is intentionally restrained: orange is a signal for action and progress, not a background color.

| Token | Value | Role |
|---|---|---|
| `ember` | `#F26A2E` | Primary actions, selected state, progress |
| `burnt` | `#C94C24` | Hover / stronger interaction state |
| `apricot` | `#FFE3D1` | Soft selection backgrounds, low-intensity emphasis |
| `ink` | `#1D252C` | Primary text, headings |
| `charcoal` | `#454A4D` | Secondary text |
| `stone` | `#8C8983` | Metadata, disabled state |
| `cream` | `#FAF7F1` | Application background |
| `paper` | `#FFFDFC` | Cards, elevated surfaces |
| `clay` | `#E6DED5` | Hairline borders |
| `sage` | `#7C9A88` | Positive / safe / completed |
| `blueGray` | `#6C8190` | Neutral secondary information |
| `rust` | `#B3452C` | Errors — deliberately distinct from `ember`, so danger is never confused with a call to action |

Two separate radius scales exist by design, not oversight: `operationalRadius` (4-8px) for the information-dense control-room dashboard, and `consumerRadius` (10-16px) for the mobile app, which is built for less technical, less literate field users and favors larger touch targets, icon-plus-label pairing on every control, and status that is always shown as color, icon, and label together — never color alone.

Typography follows three roles rather than one generic sans-serif: a display serif for large statements, a product sans for everyday interface text, and a monospace face reserved for IDs, timestamps, and other data that benefits from fixed-width alignment.

Both apps consume the same `packages/design-tokens` values — the dashboard through a Tailwind preset, the mobile app through plain `StyleSheet` constants — so the same brand renders correctly on both without a shared component library or duplicated hex values.

## Getting started

Prerequisites: Node.js 20+, npm, Python 3.11+ (for the ML service), and a local or hosted PostgreSQL instance.

```bash
npm install
cp .env.example .env          # fill in DATABASE_URL, JWT_SECRET, etc.
npx prisma migrate dev
npx prisma db seed
```

Bring the system up in this order — each later piece depends on the one before it being reachable:

```bash
npm run dev:ml          # FastAPI, http://localhost:8000
npm run dev:api         # Express + Socket.io, http://localhost:4000
npm run dev:worker      # predictive tick loop
npm run dev:dashboard   # Next.js, http://localhost:3000
npm run dev:mobile      # Expo dev server — scan with a dev-client build, not Expo Go
```

The mobile app cannot run in Expo Go: it depends on `react-native-ble-mesh`, a custom native module that only works inside a real dev-client or production build. See [Mobile app builds](#mobile-app-builds).

## Environment variables

Defined in `.env.example` at the repository root and `apps/mobile/.env.example` for the mobile app. The important ones:

| Variable | Used by | Purpose |
|---|---|---|
| `DATABASE_URL` | api, worker | PostgreSQL connection string |
| `JWT_SECRET` | api | Signs and verifies session tokens |
| `DEV_AUTH_BYPASS` | api | Opt-in, non-production-only escape hatch that restores the old permissive auth behavior for local dashboard-only development. Defaults to `false`; must never be `true` in a deployed environment |
| `SOCKET_CORS_ORIGINS` | api | Allowed origins for the Socket.io/CORS layer |
| `ML_SERVICE_URL` | worker | Base URL of the FastAPI inference service |
| `WORKER_TICK_INTERVAL_MS` | worker | Prediction loop interval, default 60000 |
| `NEXT_PUBLIC_API_URL` / `NEXT_PUBLIC_SOCKET_URL` | dashboard | API and Socket.io endpoints the browser talks to |
| `EXPO_PUBLIC_API_URL` / `EXPO_PUBLIC_SOCKET_URL` | mobile | Same, using Expo's required `EXPO_PUBLIC_` client-exposed prefix — not interchangeable with Next's `NEXT_PUBLIC_` prefix |

Never commit a real `.env` file. Secrets belong in Render's and Vercel's own environment variable stores in deployed environments.

## Mobile app builds

Because the app depends on native Bluetooth code, it cannot be tested through Expo Go and cannot be previewed in a simulator without Xcode or Android Studio installed locally. The supported path is [EAS Build](https://docs.expo.dev/build/introduction/), which compiles in Expo's cloud and hands back an installable binary:

```bash
cd apps/mobile
npx eas-cli login
npx eas-cli build --platform android --profile preview   # installable .apk, no paid account required
npx eas-cli build --platform ios --profile preview        # requires an active Apple Developer Program account
```

Android is the practical default for field testing: it produces a sideloadable `.apk` with no developer-account cost. A real iOS device build requires an active Apple Developer Program membership to sign the binary; without one, iOS testing is limited to the Simulator on a Mac with Xcode installed.

## Testing

```bash
npm run test:db                          # Prisma schema tests
npm test --workspace=services/api        # API route and middleware tests
npx tsc --noEmit                         # type-check every workspace
```

The ML service has its own Python test suite (`services/ml-service/test_main.py`, run with `pytest`) covering artifact loading, schema validation, and graceful handling of unknown categorical inputs.

## Deployment

```mermaid
flowchart LR
    subgraph Vercel
        Dashboard[Next.js Dashboard]
    end
    subgraph Render
        API[Node API]
        Worker[Predictive Worker]
        ML[FastAPI ML Service]
        PG[(PostgreSQL)]
    end
    subgraph "Not deployed yet"
        Mobile["Expo Mobile App<br/>(EAS Build → sideloaded .apk)"]
    end

    Dashboard --> API
    API --> PG
    Worker --> PG
    Worker --> ML
```

`render.yaml` defines all four Render services (database, ML service, API, worker) as a single blueprint. The dashboard deploys to Vercel independently — point its `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_SOCKET_URL` at the deployed Render API's URL. The mobile app has no server-side deployment target; it is distributed as a built binary via EAS, not hosted.

## Known limitations and open follow-ups

Documenting these plainly rather than leaving them implicit:

- The `Incident.bleMessageId` column and its migration were authored to support BLE-relayed emergency deduplication, but have not been applied against a live database in this environment — run `npx prisma migrate deploy` (or `migrate dev` to confirm no drift) before relying on that path.
- BLE mesh behavior between two real devices has not been hardware-tested; it needs two physical phones, both with Bluetooth on and cellular data off, to validate range and relay behavior end to end.
- Task completion in the mobile app is currently local-only UI state — there is no `Task`-backed API endpoint for a mesh-relayed dispatch to be marked complete server-side.
- A handful of dashboard modals (`EmergencyModal`, `DispatchModal`, `LostFoundBoard`) still use a few raw, untokenized colors rather than the full Ember Atelier token set.
- iOS builds require an Apple Developer Program membership and have not been produced; Android is the currently supported build target for device testing.

## Further reading

- `AGENTS.md` — the operating contract every contributor (human or AI agent) follows: source-of-truth hierarchy, service ownership boundaries, and the failure modes this project has deliberately guarded against.
- `docs/WariPlus_MASTER_CONTEXT.md` — full project history: research references, dataset analysis, every modeling decision and why the alternatives were rejected.
- `docs/WariPlus_PRD.md` — product requirements, page-by-page sitemap, and the ML pipeline's synthetic-data methodology in detail.
- `docs/design.md` — the complete Ember Atelier design specification.
