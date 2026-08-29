# WariPlus — AGENTS.md

## Purpose

This repository is being built by multiple coding agents working as one engineering team.

This file is the **operating contract for every coding agent** working on WariPlus.

Before changing code, an agent MUST understand the project requirements, architecture, design system, current ML artifact, and boundaries between services.

---

# 1. Source-of-Truth Hierarchy

Read these files before making meaningful changes:

```text
1. docs/WariPlus_MASTER_CONTEXT.md
2. docs/WariPlus_PRD.md
3. docs/tech.md
4. docs/design.md
```

Use them for different purposes:

```text
WariPlus_MASTER_CONTEXT.md
→ overall project memory, decisions, ML results, BLE strategy, research, deployment

WariPlus_PRD.md
→ product requirements, users, workflows, pages, behaviours

tech.md
→ technical architecture, services, communication, deployment

design.md
→ visual language, design tokens, typography, spacing, components
```

### Conflict handling

When documents disagree:

1. Do not silently choose one.
2. Identify the conflict.
3. Determine whether the newer project decision resolves it.
4. Update the appropriate documentation if the decision has materially changed.
5. Keep implementation and documentation synchronized.

Known example:

```text
Old architecture:
EWMA-only prediction

Current architecture:
trained Gradient Boosting Δ-density model
served by FastAPI
```

Do NOT revert the production ML architecture to EWMA-only merely because an older section still mentions it.

EWMA remains a useful fallback where documented.

---

# 2. Core Engineering Principle

WariPlus is **one system**, not a collection of independent demos.

```text
Product requirements
        ↓
Shared contracts
        ↓
Frontend
        ↓
Backend
        ↓
Database
        ↓
Realtime
        ↓
Predictive worker
        ↓
ML service
        ↓
Mobile/BLE
```

Every implementation decision must preserve interoperability between these layers.

Prefer:

```text
small
typed
testable
replaceable
documented
```

over:

```text
clever
duplicated
implicit
monolithic
```

---

# 3. Never Break the Design System

`docs/design.md` is the visual source of truth.

Do not independently invent:

- colors
- typography
- button styles
- card styles
- spacing
- border radii
- shadows
- interaction states

Build reusable design tokens and primitives first, then use those primitives everywhere.

The design system should be implemented as reusable code rather than duplicated CSS.

Expected conceptual structure:

```text
design/
├── tokens
├── colors
├── typography
├── spacing
├── radius
├── shadows
└── component primitives
```

Every new UI feature must use the established system.

### Important distinction

The pages do NOT all need identical layouts.

A:

```text
marketing page
admin dashboard
leader emergency screen
mobile task screen
```

can have different compositions while still feeling like the same product.

---

# 4. HTML Prototype Rule

The existing WariPlus HTML dashboard is a product/UI reference.

Do not throw away its intended functionality.

Rebuild its:

- information architecture
- visible states
- workflows
- dashboard concepts
- alert behaviour
- resource views
- connectivity views
- emergency flows
- dispatch flows

as proper React/Next.js components.

Do not blindly paste the monolithic HTML into production.

Preferred migration:

```text
HTML prototype
      ↓
identify sections/states
      ↓
component boundaries
      ↓
typed React components
      ↓
connect to real API/realtime state
```

---

# 5. Architecture Boundaries

## Frontend

```text
apps/dashboard/
```

Owns:

- Next.js UI
- map
- dashboard
- admin workflows
- browser-side realtime client
- public pages
- PWA behaviour where applicable

Deployment:

```text
Vercel
```

---

## Mobile

```text
apps/mobile/
```

Owns:

- React Native / Expo
- leader UI
- volunteer UI
- emergency UI
- flag instruction screen
- offline queue
- BLE mesh
- native device permissions
- local persistence
- connectivity state

---

## API

```text
services/api/
```

Owns:

- request validation
- domain API
- authentication integration
- database access
- incidents
- resources
- dispatch
- observations
- leaders
- zones

Deployment:

```text
Render
```

unless the current architecture explicitly assigns a stateless route to another host.

---

## Predictive Worker

```text
services/worker/
```

Owns:

- periodic prediction cycle
- aggregation of latest observations
- feature construction
- ML service calls
- future-density reconstruction
- safety evaluation
- predicted breach detection
- fallback prediction
- realtime alert emission
- proactive dispatch suggestions

This is a continuously running service.

Do not put the always-on loop inside a page or a request-only frontend handler.

---

## ML Service

```text
services/ml-service/
```

Owns:

- loading the `.joblib` artifact
- input validation
- feature-schema validation
- model inference
- health endpoint
- model metadata endpoint

It does NOT own:

- UI decisions
- dispatch decisions
- incident creation policy
- notification policy

The ML service answers:

```text
"What is the predicted future density/change?"
```

The business/safety layer answers:

```text
"What should WariPlus do about that?"
```

---

## Database

```text
prisma/
```

Owns:

- PostgreSQL schema
- migrations
- relations
- constraints
- indexes

PostgreSQL is the source of truth.

---

# 6. Required Shared Contracts

Create shared typed contracts before large-scale integration.

Conceptual package:

```text
packages/
├── shared-types/
├── event-contracts/
└── validation/
```

Examples:

```ts
type ZoneStatus =
  | "SAFE"
  | "WARNING"
  | "DANGER";
```

Prediction contract:

```ts
interface ZonePrediction {
  zoneId: string;
  observedDensity: number;
  predictedDeltaDensity15: number;
  predictedDensity15: number;
  predictedCrowd: number;
  capacity: number;
  status: ZoneStatus;
}
```

The exact schema must follow the current implementation/docs.

Do not create several incompatible versions of the same concept.

---

# 7. Realtime Contract

Realtime events must have stable, documented names and payloads.

Current conceptual events include:

```text
dindi:ping
zone:update
zone:alert
dispatch:update
task:update
lostfound:match
```

Potential additional presence/connectivity events:

```text
leader:online
leader:offline
leader:stale
connectivity:update
incident:new
incident:update
resource:update
```

Before adding a new event:

1. Search for an existing equivalent.
2. Prefer extending an existing contract.
3. Document the payload.
4. Update all consumers together.

Do not silently rename an event used by another service.

---

# 8. API Rules

Every endpoint must define:

```text
method
path
request schema
response schema
authentication
authorization
failure states
```

Validate user-controlled data at the boundary.

Do not trust:

```text
client-supplied role
client-supplied zone ownership
client-supplied resource availability
client-supplied capacity decisions
```

Server-side authorization must decide what the user can actually do.

---

# 9. Database Rules

Use Prisma migrations.

Never edit production schema manually when the change belongs in the Prisma schema.

Add appropriate:

- foreign keys
- uniqueness constraints
- indexes
- timestamps
- status fields
- audit information

Do not create a new table when an existing domain entity already represents the concept.

---

# 10. ML Rules

## Current chosen model

The production prototype model is:

```text
GradientBoostingRegressor
```

predicting:

```text
delta_density_15
```

not directly:

```text
future_density
```

Reconstruction:

```text
predicted_future_density =
    observed_density_now
    +
    predicted_delta_density
```

Then:

```text
predicted_future_density
        ↓
predicted_future_crowd
        ↓
capacity/safety engine
```

### Current prototype metrics

```text
MAE  ≈ 0.027885 people/m²
RMSE ≈ 0.037709 people/m²
R²   ≈ 0.975986

Capacity breach:
Precision ≈ 0.9951
Recall    ≈ 0.7513
F1        ≈ 0.8562
```

These are **synthetic Wari forecasting results**, not field-validated real-Wari performance.

Never represent them as real-world safety certification.

---

# 11. ML Artifact Rule

The model artifact is:

```text
models/wari_delta_forecaster.joblib
```

and metadata:

```text
models/metadata.json
```

The artifact contains the fitted preprocessing + model pipeline.

Do NOT reimplement the model preprocessing manually in Node or frontend code.

Preferred:

```text
raw API features
      ↓
FastAPI
      ↓
joblib pipeline
      ↓
prediction
```

The exact feature schema must come from:

```text
metadata.json
```

and the current ML documentation/code.

If feature names change, update:

- model metadata
- inference validation
- worker feature builder
- tests

together.

---

# 12. ML Service Boundary

FastAPI should remain intentionally small.

Conceptual endpoints:

```text
GET  /health
GET  /model-info
POST /predict
```

A prediction request should be strongly validated.

Do not allow arbitrary unvalidated dictionaries to become the long-term public contract.

Prefer a typed request model.

---

# 13. Predictive Worker Rule

The worker is the bridge between live data and ML.

Conceptual loop:

```text
latest observations
        ↓
aggregate by zone
        ↓
construct features
        ↓
call FastAPI
        ↓
predicted Δ-density
        ↓
future density
        ↓
safety engine
        ↓
database update
        ↓
Socket.io alert
```

The worker must be resilient.

If the ML service fails:

```text
ML unavailable
    ↓
fallback trend/EWMA method
    ↓
continue operating
```

A temporary ML failure must not bring down the rest of WariPlus.

---

# 14. Safety Logic Rule

Do not make safety decisions purely from R²/MAE.

Safety combines:

```text
current density
future predicted density
recent density change
velocity
adjacent-zone pressure
zone capacity
```

Conceptually:

```text
Forecast
    +
Physical/operational context
    ↓
Safety decision
```

The safety state is:

```text
SAFE
WARNING
DANGER
```

Capacity values must be configurable.

Synthetic capacity values are simulation assumptions.

---

# 15. BLE Rules

Selected repository:

```text
https://github.com/suhailtajshaik/react-native-ble-mesh
```

BLE is primarily a mobile-device concern.

Recommended topology:

```text
Leader phone
      ↓ BLE
Relay phone
      ↓
Gateway/device
      ↓
Cellular/Internet
      ↓
Backend
```

Fallback:

```text
Cellular
   ↓
BLE mesh
   ↓
SMS
```

BLE message envelopes should support:

```text
message ID
sender ID
zone ID
timestamp
sequence
message type
TTL
payload
```

Important behaviours:

```text
deduplication
sequence handling
TTL
authentication
replay protection
offline queue
acknowledgement
sync
```

Do not put sensitive unnecessary personal information into mesh messages.

---

# 16. Offline-First Rule

For mobile workflows:

```text
user action
    ↓
persist locally
    ↓
try cellular
    ↓
BLE if cellular fails
    ↓
SMS fallback if necessary
    ↓
sync later
```

Offline behaviour must be an explicit state, not an afterthought.

UI should show:

```text
online
syncing
offline
queued
synced
failed
```

---

# 17. Dispatch Rules

Prediction can trigger a **dispatch suggestion** or configurable automated action.

Example:

```text
Zone predicted to breach
        ↓
risk policy
        ↓
nearest appropriate resource
        ↓
dispatch suggestion
```

Never allow an ML prediction to directly perform destructive/irreversible operational actions without the agreed policy layer.

The business layer decides:

```text
automatic
manual approval
notification only
```

---

# 18. Authentication / Authorization

Roles are conceptually:

```text
ADMIN
LEADER
VOLUNTEER
```

Do not assume UI visibility equals authorization.

Authorization must exist server-side.

Examples:

```text
leader:
  submit own/group observations
  report emergency
  receive zone alerts

volunteer:
  accept/complete tasks
  submit observations
  interact with assigned workflows

admin:
  configure zones
  configure capacities
  inspect all incidents
  dispatch resources
```

Use the exact current PRD when implementing permissions.

---

# 19. Maps

Current direction:

```text
React-Leaflet
OpenStreetMap
```

The map needs multiple operational layers:

```text
current density
predicted danger
leaders
incidents
resources
route
zones
```

The prediction overlay must be visually distinct from current density.

The existing architecture specifies a dashed predicted-danger overlay. Preserve that distinction.

---

# 20. Localization

WariPlus is intended to serve Indian users in operational contexts.

Support the project's existing Marathi/English direction.

Do not replace Marathi UI copy with English simply because it is easier to implement.

Avoid hardcoding large amounts of visible copy directly inside deeply nested components.

Prefer translation/content constants.

---

# 21. Error Handling

Every production feature should have explicit:

```text
loading
success
empty
error
offline
retry
```

states where applicable.

For emergency workflows, never leave the user wondering whether a report actually reached the server.

Show:

```text
sent
queued
failed
```

as distinct states.

---

# 22. Testing Rules

Every meaningful feature should include appropriate tests.

Minimum categories:

```text
unit
integration
API
database
UI
realtime
offline
```

For ML:

```text
artifact loads
input schema validates
prediction returns
unknown categorical values do not crash pipeline
model output has expected shape
```

For BLE:

```text
message serialization
deduplication
TTL
queue
reconnection
sync
```

For prediction:

```text
safe case
warning case
danger case
ML unavailable fallback
```

---

# 23. Agent Roles

Agents should have clear ownership.

## Architect

Own:

```text
architecture
contracts
dependencies
cross-service decisions
```

## Design-system agent

Own:

```text
tokens
components
visual consistency
responsive rules
accessibility
```

## Frontend agent

Own:

```text
Next.js
dashboard
maps
UI workflows
```

## Backend agent

Own:

```text
API
Prisma
database
business logic
```

## Realtime agent

Own:

```text
Socket.io
event contracts
presence
subscriptions
```

## ML agent

Own:

```text
FastAPI
joblib
feature validation
inference
model metadata
```

## Worker agent

Own:

```text
periodic prediction
feature aggregation
risk evaluation
fallback
```

## Mobile/BLE agent

Own:

```text
React Native
offline state
BLE
relay
sync
```

## QA/security agent

Own:

```text
tests
security
failure modes
integration
```

---

# 24. File Ownership

Prefer these boundaries:

```text
apps/dashboard/
→ frontend agent

apps/mobile/
→ mobile/BLE agent

services/api/
→ backend agent

services/worker/
→ worker agent

services/ml-service/
→ ML agent

prisma/
→ backend/database agent

packages/
→ architecture/shared-contracts agent

docs/
→ architecture/product/design agents
```

Agents may read outside their area but should not casually rewrite other teams' modules.

---

# 25. Working Method

For every non-trivial task:

## 1. Inspect

Read the relevant docs and current code.

## 2. State understanding

Identify:

```text
what changes
why it changes
affected services
affected files
dependencies
```

## 3. Plan

Choose the smallest implementation that satisfies the requirement.

## 4. Implement

Keep changes localized.

## 5. Test

Run relevant tests immediately.

## 6. Review

Check:

```text
requirements
architecture
design
security
errors
integration
```

## 7. Commit

Commit only verified work.

---

# 26. Superpowers Workflow

The project uses the `obra/superpowers` workflow.

Repository:

```text
https://github.com/obra/superpowers
```

Use its development discipline:

```text
brainstorm
→ clarify requirements
→ design
→ approve plan
→ implement
→ test
→ review
```

Do not skip design/planning for large features.

Do not turn every tiny CSS adjustment into a massive process.

Use judgement.

---

# 27. Agent Skills

The project also uses:

```text
https://github.com/addyosmani/agent-skills
```

Use the relevant skills for:

- specification
- implementation
- testing
- code review
- requirements clarification

Do not invoke every available skill on every task.

Choose the smallest relevant set.

---

# 28. Avoid These Failure Modes

### F1 — Wrong work

Agent builds a technically impressive feature that isn't required.

Prevention:

```text
check PRD
check current task
```

### F2 — False completion

Agent says "done" without testing.

Prevention:

```text
run tests
inspect output
```

### F3 — Silent architectural drift

Agent introduces a second way to do something that already exists.

Examples:

```text
second API contract
second auth mechanism
second design system
second realtime event name
```

Prevention:

```text
search repository first
```

### F4 — Abandonment

Feature works only in the happy path.

Prevention:

```text
test offline
test failure
test empty state
test reconnect
```

---

# 29. Dependency Rule

Before adding a dependency:

1. Check whether the repository already solves the problem.
2. Check whether the existing stack can solve it.
3. Prefer minimal dependencies.
4. Explain why the dependency exists.
5. Check compatibility with Vercel/Render/mobile targets.

Do not introduce a package merely because it is convenient.

---

# 30. Security Rules

Do not commit:

```text
API keys
tokens
passwords
private credentials
production secrets
```

Never hardcode secrets into frontend code.

Treat all client input as untrusted.

Validate:

```text
IDs
coordinates
timestamps
group sizes
incident severity
resource IDs
message sequence
```

Protect admin-only APIs.

---

# 31. Performance Rules

The dashboard should remain usable during high event volume.

Do not:

```text
refetch entire database every second
rerender the whole map for one marker
broadcast huge payloads
send unnecessary BLE packets
```

Prefer:

```text
incremental updates
event-driven updates
aggregated zone state
memoized expensive UI
bounded history windows
```

---

# 32. Synthetic Data Rules

Synthetic data is for:

```text
training prototype
testing
demo seeding
development
```

It is NOT real Wari ground truth.

The final synthetic dataset currently contains approximately:

```text
184,080 forecasting rows
```

with:

```text
1-minute resolution
8 operational zones
15-minute forecast target
```

The system should eventually incorporate real leader-ping data.

---

# 33. Real-Data Evolution

Training sources are conceptually:

```text
KAGGLE
SYNTHETIC
REAL_PING
```

Long-term evolution:

```text
Kaggle + synthetic
       ↓
synthetic + real
       ↓
real-dominated
       ↓
Wari-specific model
```

Do not silently alter training methodology in production.

Record:

```text
model version
training data range
feature schema
metrics
code version
```

---

# 34. Current Model Artefacts

Expected:

```text
models/
├── wari_delta_forecaster.joblib
└── metadata.json
```

Synthetic dataset:

```text
data/
└── wari_synthetic_forecasting_dataset.csv
```

Do not put the huge dataset into the browser bundle.

---

# 35. Environment / Deployment Awareness

Target deployment:

```text
Vercel
→ Next.js frontend

Render
→ Node API
→ predictive worker
→ FastAPI ML service
→ PostgreSQL
→ realtime service
```

Do not assume:

```text
local filesystem persistence
serverless process persistence
browser BLE availability
```

when designing production behaviour.

---

# 36. Demo Reliability

The hackathon demo must not depend on perfect internet or long data accumulation.

Prepare:

```text
seeded zone observations
seeded incidents
seeded resources
seeded predictive scenario
```

The predictive worker should be able to demonstrate:

```text
safe
→ increasing
→ predicted breach
→ alert
→ dispatch
```

BLE should have a reproducible demonstration path.

---

# 37. Definition of Done

A feature is NOT done merely because:

```text
code compiles
```

It is done when applicable:

```text
PRD requirement satisfied
design system followed
API contract works
database behaviour works
realtime behaviour works
error states exist
offline behaviour considered
tests pass
no unrelated regressions
documentation updated when architecture/contract changed
```

For integration work:

```text
frontend ↔ backend ↔ database ↔ realtime ↔ worker ↔ ML
```

must be tested end to end where relevant.

---

# 38. Documentation Rule

When architecture changes materially, update:

```text
docs/tech.md
docs/WariPlus_MASTER_CONTEXT.md
```

When product behaviour changes materially, update:

```text
docs/WariPlus_PRD.md
```

When visual rules change, update:

```text
docs/design.md
```

Do not let code become the only place where an architectural decision exists.

---

# 39. Final Instruction

Before every significant change, ask:

```text
What does the PRD require?

What does the architecture say?

What does the design system say?

What existing code already solves part of this?

Which agent owns this?

What contract does this change expose?

How will I test it?

What happens when it fails?
```

Then make the smallest change that moves WariPlus forward.

# 40. Project North Star

WariPlus should ultimately feel like one coherent operational system:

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

with resilient communications:

```text
Internet
   ↓
BLE mesh
   ↓
SMS
```

and an evolving intelligence layer:

```text
Kaggle
   ↓
Synthetic Wari
   ↓
Real Wari observations
   ↓
Wari-specific forecasting
```

Build the system as one machine, with agents acting as specialized engineering roles rather than independent authors.
