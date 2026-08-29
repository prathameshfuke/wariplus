/**
 * WariPlus — Database Integration Tests
 *
 * Tests run against a real PostgreSQL database (wariplus_test).
 * They verify schema integrity, constraint enforcement, and
 * critical data invariants the predictive worker depends on.
 *
 * Run: npm run test:db
 * DB:  wariplus_test (set in .env.test)
 *
 * Setup: prisma migrate deploy must run against wariplus_test first.
 *   DATABASE_URL=postgresql://aad1patil@localhost:5432/wariplus_test \
 *     npx prisma migrate deploy
 */

import { PrismaClient } from "@prisma/client";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

// ─── Client setup ────────────────────────────────────────────────────────────

const prisma = new PrismaClient({
  datasources: {
    db: {
      url:
        process.env.DATABASE_URL ??
        "postgresql://aad1patil@localhost:5432/wariplus_test",
    },
  },
});

// ─── Helpers ─────────────────────────────────────────────────────────────────

async function createTestZone(code = "T", overrides: Record<string, unknown> = {}) {
  return prisma.zone.create({
    data: {
      code,
      name: `Test Zone ${code}`,
      archetype: "CORRIDOR",
      areaM2: 10_000,
      safeCapacityThreshold: 40_000,
      routeOrder: 99 + code.charCodeAt(0), // Unique per test code
      isDestinationZone: false,
      ...overrides,
    },
  });
}

async function createTestUser(phone: string, role: "ADMIN" | "LEADER" | "VOLUNTEER" = "LEADER") {
  return prisma.user.create({
    data: { phone, name: `Test User ${phone}`, role },
  });
}

// ─── Teardown ────────────────────────────────────────────────────────────────

afterEach(async () => {
  // Delete in dependency order (FK safe)
  await prisma.trainingRecord.deleteMany();
  await prisma.task.deleteMany();
  await prisma.lostFoundCase.deleteMany();
  await prisma.connectivityEvent.deleteMany();
  await prisma.dispatch.deleteMany();
  await prisma.incident.deleteMany();
  await prisma.resource.deleteMany();
  await prisma.prediction.deleteMany();
  await prisma.crowdObservation.deleteMany();
  await prisma.leader.deleteMany();
  await prisma.volunteer.deleteMany();
  await prisma.dindi.deleteMany();
  await prisma.user.deleteMany();
  await prisma.zone.deleteMany({ where: { code: { startsWith: "T" } } });
});

afterAll(async () => {
  await prisma.$disconnect();
});

// =============================================================
// 1. SCHEMA INTEGRITY — all 14 entities are reachable
// =============================================================

describe("Schema integrity", () => {
  it("can query all 14 entity tables", async () => {
    // Verify Prisma can issue a SELECT against every table.
    // If any table/model is missing from the schema, this throws.
    await expect(prisma.user.count()).resolves.toBeGreaterThanOrEqual(0);
    await expect(prisma.zone.count()).resolves.toBeGreaterThanOrEqual(0);
    await expect(prisma.leader.count()).resolves.toBeGreaterThanOrEqual(0);
    await expect(prisma.volunteer.count()).resolves.toBeGreaterThanOrEqual(0);
    await expect(prisma.dindi.count()).resolves.toBeGreaterThanOrEqual(0);
    await expect(prisma.crowdObservation.count()).resolves.toBeGreaterThanOrEqual(0);
    await expect(prisma.prediction.count()).resolves.toBeGreaterThanOrEqual(0);
    await expect(prisma.incident.count()).resolves.toBeGreaterThanOrEqual(0);
    await expect(prisma.resource.count()).resolves.toBeGreaterThanOrEqual(0);
    await expect(prisma.dispatch.count()).resolves.toBeGreaterThanOrEqual(0);
    await expect(prisma.lostFoundCase.count()).resolves.toBeGreaterThanOrEqual(0);
    await expect(prisma.connectivityEvent.count()).resolves.toBeGreaterThanOrEqual(0);
    await expect(prisma.task.count()).resolves.toBeGreaterThanOrEqual(0);
    await expect(prisma.trainingRecord.count()).resolves.toBeGreaterThanOrEqual(0);
  });
});

// =============================================================
// 2. ZONE — creation, defaults, archetype enum
// =============================================================

describe("Zone", () => {
  it("creates a zone with all required fields and correct defaults", async () => {
    const zone = await createTestZone("T1");
    expect(zone.code).toBe("T1");
    expect(zone.status).toBe("SAFE"); // default
    expect(zone.predictedStatus).toBeNull(); // null until worker runs
    expect(zone.warningThreshold).toBe(0.70);
    expect(zone.dangerThreshold).toBe(0.90);
    expect(zone.isActive).toBe(true);
    expect(zone.lastObservationAt).toBeNull();
  });

  it("enforces unique zone code", async () => {
    await createTestZone("T2");
    await expect(createTestZone("T2")).rejects.toThrow();
  });

  it("enforces unique routeOrder", async () => {
    await createTestZone("T3", { routeOrder: 200 });
    await expect(createTestZone("T4", { routeOrder: 200 })).rejects.toThrow();
  });

  it("accepts all ZoneArchetype values", async () => {
    for (const [i, archetype] of (["ORIGIN", "CORRIDOR", "HALT", "CONVERGENCE"] as const).entries()) {
      const zone = await createTestZone(`A${i}`, { routeOrder: 300 + i, archetype });
      expect(zone.archetype).toBe(archetype);
    }
  });

  it("accepts all ZoneStatus values via update", async () => {
    const zone = await createTestZone("T5");
    for (const status of ["SAFE", "WARNING", "DANGER"] as const) {
      const updated = await prisma.zone.update({
        where: { id: zone.id },
        data: { status },
      });
      expect(updated.status).toBe(status);
    }
  });
});

// =============================================================
// 3. USER / LEADER / VOLUNTEER — profile uniqueness
// =============================================================

describe("User, Leader, Volunteer", () => {
  it("creates a user with phone (OTP auth path)", async () => {
    const user = await createTestUser("+91-9000000001");
    expect(user.role).toBe("LEADER");
    expect(user.phone).toBe("+91-9000000001");
    expect(user.email).toBeNull();
  });

  it("enforces unique phone per user", async () => {
    await createTestUser("+91-9000000002");
    await expect(createTestUser("+91-9000000002")).rejects.toThrow();
  });

  it("creates a leader profile linked to a user and zone", async () => {
    const zone = await createTestZone("T6");
    const user = await createTestUser("+91-9000000003");
    const leader = await prisma.leader.create({
      data: {
        userId: user.id,
        zoneId: zone.id,
        groupCount: 75,
        battery: 90,
        lastPingAt: new Date(),
        status: "ONLINE",
      },
    });
    expect(leader.status).toBe("ONLINE");
    expect(leader.zoneId).toBe(zone.id);
  });

  it("enforces one leader profile per user (@@unique userId)", async () => {
    const zone = await createTestZone("T7");
    const user = await createTestUser("+91-9000000004");
    await prisma.leader.create({ data: { userId: user.id, zoneId: zone.id } });
    await expect(
      prisma.leader.create({ data: { userId: user.id, zoneId: zone.id } })
    ).rejects.toThrow();
  });

  it("creates a volunteer with skills array", async () => {
    const zone = await createTestZone("T8");
    const user = await createTestUser("+91-9000000005", "VOLUNTEER");
    const vol = await prisma.volunteer.create({
      data: {
        userId: user.id,
        zoneId: zone.id,
        skills: ["first-aid", "marathi"],
        status: "AVAILABLE",
      },
    });
    expect(vol.skills).toContain("first-aid");
  });
});

// =============================================================
// 4. CROWD OBSERVATION — BLE deduplication constraint
// =============================================================

describe("CrowdObservation — BLE deduplication", () => {
  it("allows two observations with bleMessageId = null (no unique conflict)", async () => {
    const zone = await createTestZone("T9");
    const obs1 = await prisma.crowdObservation.create({
      data: {
        zoneId: zone.id,
        observedCrowdCount: 1000,
        observedDensityM2: 0.5,
        source: "CELLULAR",
        observedAt: new Date(),
      },
    });
    const obs2 = await prisma.crowdObservation.create({
      data: {
        zoneId: zone.id,
        observedCrowdCount: 1100,
        observedDensityM2: 0.55,
        source: "CELLULAR",
        observedAt: new Date(),
      },
    });
    expect(obs1.id).not.toBe(obs2.id);
  });

  it("rejects duplicate bleMessageId (BLE dedup constraint)", async () => {
    const zone = await createTestZone("TA");
    const sharedMsgId = "ble-test-uuid-001";

    await prisma.crowdObservation.create({
      data: {
        zoneId: zone.id,
        observedCrowdCount: 1500,
        observedDensityM2: 0.75,
        source: "BLE",
        bleMessageId: sharedMsgId,
        observedAt: new Date(),
      },
    });

    // Simulates BLE relay retry — same bleMessageId arriving again
    await expect(
      prisma.crowdObservation.create({
        data: {
          zoneId: zone.id,
          observedCrowdCount: 1500,
          observedDensityM2: 0.75,
          source: "BLE",
          bleMessageId: sharedMsgId,
          observedAt: new Date(),
        },
      })
    ).rejects.toThrow();
  });

  it("allows unique bleMessageId values from different leaders", async () => {
    const zone = await createTestZone("TB");
    await prisma.crowdObservation.create({
      data: {
        zoneId: zone.id,
        observedCrowdCount: 800,
        observedDensityM2: 0.4,
        source: "BLE",
        bleMessageId: "ble-uuid-leader-001",
        observedAt: new Date(),
      },
    });
    await prisma.crowdObservation.create({
      data: {
        zoneId: zone.id,
        observedCrowdCount: 900,
        observedDensityM2: 0.45,
        source: "BLE",
        bleMessageId: "ble-uuid-leader-002",
        observedAt: new Date(),
      },
    });
    const count = await prisma.crowdObservation.count({
      where: { zoneId: zone.id },
    });
    expect(count).toBe(2);
  });

  it("records source correctly for all ObsSource variants", async () => {
    const zone = await createTestZone("TC");
    for (const source of ["CELLULAR", "BLE", "SMS", "SIMULATED"] as const) {
      await prisma.crowdObservation.create({
        data: {
          zoneId: zone.id,
          observedCrowdCount: 500,
          observedDensityM2: 0.25,
          source,
          observedAt: new Date(),
        },
      });
    }
    const rows = await prisma.crowdObservation.findMany({
      where: { zoneId: zone.id },
      select: { source: true },
    });
    const sources = rows.map((r) => r.source);
    expect(sources).toContain("CELLULAR");
    expect(sources).toContain("BLE");
    expect(sources).toContain("SMS");
    expect(sources).toContain("SIMULATED");
  });

  it("worker query pattern: fetches last 15 min by zoneId ordered by observedAt DESC", async () => {
    const zone = await createTestZone("TD");
    const now = new Date();
    const cutoff = new Date(now.getTime() - 15 * 60 * 1000);

    // Old observation (should not appear in 15-min window)
    await prisma.crowdObservation.create({
      data: {
        zoneId: zone.id,
        observedCrowdCount: 100,
        observedDensityM2: 0.1,
        source: "SIMULATED",
        observedAt: new Date(now.getTime() - 20 * 60 * 1000),
      },
    });

    // Recent observations (should appear)
    await prisma.crowdObservation.create({
      data: {
        zoneId: zone.id,
        observedCrowdCount: 200,
        observedDensityM2: 0.2,
        source: "SIMULATED",
        observedAt: new Date(now.getTime() - 10 * 60 * 1000),
      },
    });
    await prisma.crowdObservation.create({
      data: {
        zoneId: zone.id,
        observedCrowdCount: 300,
        observedDensityM2: 0.3,
        source: "SIMULATED",
        observedAt: new Date(now.getTime() - 2 * 60 * 1000),
      },
    });

    const recent = await prisma.crowdObservation.findMany({
      where: { zoneId: zone.id, observedAt: { gte: cutoff } },
      orderBy: { observedAt: "desc" },
    });

    expect(recent).toHaveLength(2);
    expect(recent[0]!.observedCrowdCount).toBe(300); // Most recent first
    expect(recent[1]!.observedCrowdCount).toBe(200);
  });
});

// =============================================================
// 5. PREDICTION — worker writes, correct reconstruction check
// =============================================================

describe("Prediction", () => {
  it("creates a prediction with ML confidence", async () => {
    const zone = await createTestZone("TE");
    const observedDensity = 2.5;
    const delta = 0.35;
    const predicted = await prisma.prediction.create({
      data: {
        zoneId: zone.id,
        observedDensity,
        predictedDeltaDensity15: delta,
        predictedDensityT15: observedDensity + delta, // 2.85
        predictedCrowdT15: Math.round((observedDensity + delta) * zone.areaM2),
        predictedStatus: "WARNING",
        safeCapacity: zone.safeCapacityThreshold,
        confidence: "ML",
        modelVersion: "gbr-delta-v1",
      },
    });
    expect(predicted.predictedDensityT15).toBeCloseTo(2.85, 5);
    expect(predicted.confidence).toBe("ML");
    expect(predicted.forecastHorizonMin).toBe(15); // default
  });

  it("creates a prediction with EWMA_FALLBACK confidence", async () => {
    const zone = await createTestZone("TF");
    const pred = await prisma.prediction.create({
      data: {
        zoneId: zone.id,
        observedDensity: 1.8,
        predictedDeltaDensity15: 0.12,
        predictedDensityT15: 1.92,
        predictedCrowdT15: 19_200,
        predictedStatus: "SAFE",
        safeCapacity: 40_000,
        confidence: "EWMA_FALLBACK",
        modelVersion: "ewma",
      },
    });
    expect(pred.confidence).toBe("EWMA_FALLBACK");
  });

  it("stores breachExpectedAt when DANGER predicted", async () => {
    const zone = await createTestZone("TG", { safeCapacityThreshold: 20_000 });
    const breachTime = new Date(Date.now() + 8 * 60 * 1000);
    const pred = await prisma.prediction.create({
      data: {
        zoneId: zone.id,
        observedDensity: 3.6,
        predictedDeltaDensity15: 0.4,
        predictedDensityT15: 4.0,
        predictedCrowdT15: 24_000,
        predictedStatus: "DANGER",
        safeCapacity: 20_000,
        confidence: "ML",
        modelVersion: "gbr-delta-v1",
        breachExpectedAt: breachTime,
      },
    });
    expect(pred.predictedStatus).toBe("DANGER");
    expect(pred.breachExpectedAt).not.toBeNull();
  });
});

// =============================================================
// 6. RESOURCE / DISPATCH — availability and state machine
// =============================================================

describe("Resource and Dispatch", () => {
  it("creates a resource with AVAILABLE default status", async () => {
    const zone = await createTestZone("TH");
    const res = await prisma.resource.create({
      data: { type: "AMBULANCE", label: "Test-Ambulance-01", zoneId: zone.id },
    });
    expect(res.status).toBe("AVAILABLE");
  });

  it("creates a dispatch linking incident, resource, and zone", async () => {
    const zone = await createTestZone("TI");
    const user = await createTestUser("+91-9000000010");
    const leader = await prisma.leader.create({ data: { userId: user.id, zoneId: zone.id } });
    const incident = await prisma.incident.create({
      data: {
        zoneId: zone.id,
        reporterId: leader.id,
        type: "MEDICAL",
        severity: "HIGH",
        status: "OPEN",
      },
    });
    const resource = await prisma.resource.create({
      data: { type: "AMBULANCE", label: "Test-Amb-02", zoneId: zone.id },
    });
    const dispatch = await prisma.dispatch.create({
      data: {
        incidentId: incident.id,
        zoneId: zone.id,
        resourceId: resource.id,
        etaMinutes: 5,
        status: "PENDING",
      },
    });
    expect(dispatch.status).toBe("PENDING");
    expect(dispatch.incidentId).toBe(incident.id);
  });

  it("verifies dispatch status transitions", async () => {
    const zone = await createTestZone("TJ");
    const resource = await prisma.resource.create({
      data: { type: "FOOD_TRUCK", label: "FT-Test", zoneId: zone.id },
    });
    const dispatch = await prisma.dispatch.create({
      data: { zoneId: zone.id, resourceId: resource.id, status: "PENDING" },
    });

    // EN_ROUTE
    let updated = await prisma.dispatch.update({
      where: { id: dispatch.id },
      data: { status: "EN_ROUTE", enRouteAt: new Date() },
    });
    expect(updated.status).toBe("EN_ROUTE");

    // ARRIVED
    updated = await prisma.dispatch.update({
      where: { id: dispatch.id },
      data: { status: "ARRIVED", arrivedAt: new Date() },
    });
    expect(updated.status).toBe("ARRIVED");

    // COMPLETED
    updated = await prisma.dispatch.update({
      where: { id: dispatch.id },
      data: { status: "COMPLETED", completedAt: new Date() },
    });
    expect(updated.status).toBe("COMPLETED");
  });
});

// =============================================================
// 7. INCIDENT — all types and severities
// =============================================================

describe("Incident", () => {
  it("creates incident with all IncidentType values", async () => {
    const zone = await createTestZone("TK");
    for (const type of [
      "MEDICAL", "STAMPEDE", "FIRE", "MISSING_PERSON", "ALTERCATION", "OTHER",
    ] as const) {
      const incident = await prisma.incident.create({
        data: { zoneId: zone.id, type, severity: "MEDIUM" },
      });
      expect(incident.type).toBe(type);
      expect(incident.status).toBe("OPEN"); // default
    }
  });

  it("transitions incident status from OPEN → ACKNOWLEDGED → RESOLVED", async () => {
    const zone = await createTestZone("TL");
    let incident = await prisma.incident.create({
      data: { zoneId: zone.id, type: "STAMPEDE", severity: "CRITICAL" },
    });
    expect(incident.status).toBe("OPEN");

    incident = await prisma.incident.update({
      where: { id: incident.id },
      data: { status: "ACKNOWLEDGED" },
    });
    expect(incident.status).toBe("ACKNOWLEDGED");

    incident = await prisma.incident.update({
      where: { id: incident.id },
      data: { status: "RESOLVED", resolvedAt: new Date() },
    });
    expect(incident.status).toBe("RESOLVED");
    expect(incident.resolvedAt).not.toBeNull();
  });
});

// =============================================================
// 8. CONNECTIVITY EVENT
// =============================================================

describe("ConnectivityEvent", () => {
  it("records all channel types", async () => {
    const zone = await createTestZone("TM");
    for (const channel of ["CELLULAR", "BLE", "SMS"] as const) {
      const event = await prisma.connectivityEvent.create({
        data: { zoneId: zone.id, channel, status: "ONLINE" },
      });
      expect(event.channel).toBe(channel);
    }
  });

  it("stores RSSI for BLE events", async () => {
    const zone = await createTestZone("TN");
    const event = await prisma.connectivityEvent.create({
      data: { zoneId: zone.id, channel: "BLE", status: "DEGRADED", rssi: -82 },
    });
    expect(event.rssi).toBe(-82);
  });
});

// =============================================================
// 9. TRAINING RECORD — all DataSource variants
// =============================================================

describe("TrainingRecord", () => {
  it("accepts all DataSource enum values", async () => {
    const zone = await createTestZone("TO");
    for (const source of ["KAGGLE", "SYNTHETIC", "REAL_PING"] as const) {
      const record = await prisma.trainingRecord.create({
        data: {
          zoneId: zone.id,
          timestamp: new Date(),
          actualDensity: 1.5,
          source,
        },
      });
      expect(record.source).toBe(source);
    }
  });
});

// =============================================================
// 10. LOST AND FOUND — BLE tag lookup
// =============================================================

describe("LostFoundCase", () => {
  it("creates a case and finds it by bleTag", async () => {
    const zone = await createTestZone("TP");
    const bleTag = "BLE-WRISTBAND-042";
    await prisma.lostFoundCase.create({
      data: {
        name: "Test Pilgrim",
        age: 70,
        description: "Test case",
        zoneId: zone.id,
        bleTag,
        status: "OPEN",
      },
    });

    const found = await prisma.lostFoundCase.findFirst({
      where: { bleTag },
    });
    expect(found).not.toBeNull();
    expect(found!.status).toBe("OPEN");
    expect(found!.name).toBe("Test Pilgrim");
  });
});

// =============================================================
// 11. FOREIGN KEY — zone deletion prevented when observations exist
// =============================================================

describe("Foreign key integrity", () => {
  it("prevents zone deletion when observations are linked (Restrict)", async () => {
    const zone = await createTestZone("TQ");
    await prisma.crowdObservation.create({
      data: {
        zoneId: zone.id,
        observedCrowdCount: 500,
        observedDensityM2: 0.25,
        source: "CELLULAR",
        observedAt: new Date(),
      },
    });
    await expect(
      prisma.zone.delete({ where: { id: zone.id } })
    ).rejects.toThrow();
  });

  it("nullifies leaderId on observation when leader is deleted (SetNull)", async () => {
    const zone = await createTestZone("TR");
    const user = await createTestUser("+91-9000000020");
    const leader = await prisma.leader.create({ data: { userId: user.id, zoneId: zone.id } });
    const obs = await prisma.crowdObservation.create({
      data: {
        zoneId: zone.id,
        leaderId: leader.id,
        observedCrowdCount: 600,
        observedDensityM2: 0.3,
        source: "CELLULAR",
        observedAt: new Date(),
      },
    });

    // Delete leader (which cascades to delete User too via Cascade on leader)
    await prisma.leader.delete({ where: { id: leader.id } });
    await prisma.user.delete({ where: { id: user.id } });

    const updatedObs = await prisma.crowdObservation.findUnique({
      where: { id: obs.id },
    });
    expect(updatedObs!.leaderId).toBeNull(); // SetNull on delete
  });
});
