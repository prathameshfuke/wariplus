/**
 * WariPlus — Prisma Seed Script
 *
 * Populates the database with the baseline data required for:
 *   1. Local development
 *   2. Hackathon demo scenario
 *   3. Integration testing
 *
 * Zone data sourced from MASTER_CONTEXT §23 (simulation zones A–H).
 * Capacity values are SYNTHETIC ASSUMPTIONS — not real Wari field data.
 *
 * Run: npm run db:seed
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// ─── Zone definitions ───────────────────────────────────────────────────────
// Sourced from WariPlus_MASTER_CONTEXT.md §23
// areaM2 and safeCapacityThreshold are simulation assumptions.
const ZONES = [
  {
    code: "A",
    name: "Alandi Origin",
    archetype: "ORIGIN" as const,
    areaM2: 5_000,
    safeCapacityThreshold: 25_000,
    warningThreshold: 0.70,
    dangerThreshold: 0.90,
    routeOrder: 1,
    isDestinationZone: false,
  },
  {
    code: "B",
    name: "Pune Corridor",
    archetype: "CORRIDOR" as const,
    areaM2: 15_000,
    safeCapacityThreshold: 60_000,
    warningThreshold: 0.70,
    dangerThreshold: 0.90,
    routeOrder: 2,
    isDestinationZone: false,
  },
  {
    code: "C",
    name: "Pune–Saswad Corridor",
    archetype: "CORRIDOR" as const,
    areaM2: 12_000,
    safeCapacityThreshold: 50_000,
    warningThreshold: 0.70,
    dangerThreshold: 0.90,
    routeOrder: 3,
    isDestinationZone: false,
  },
  {
    code: "D",
    name: "Saswad–Jejuri Corridor",
    archetype: "CORRIDOR" as const,
    areaM2: 10_000,
    safeCapacityThreshold: 42_000,
    warningThreshold: 0.70,
    dangerThreshold: 0.90,
    routeOrder: 4,
    isDestinationZone: false,
  },
  {
    code: "E",
    name: "Jejuri–Lonand Halt",
    archetype: "HALT" as const,
    areaM2: 8_000,
    safeCapacityThreshold: 35_000,
    warningThreshold: 0.65,
    dangerThreshold: 0.85,
    routeOrder: 5,
    isDestinationZone: false,
  },
  {
    code: "F",
    name: "Lonand–Phaltan Corridor",
    archetype: "CORRIDOR" as const,
    areaM2: 10_000,
    safeCapacityThreshold: 42_000,
    warningThreshold: 0.70,
    dangerThreshold: 0.90,
    routeOrder: 6,
    isDestinationZone: false,
  },
  {
    code: "G",
    name: "Phaltan–Natepute Corridor",
    archetype: "CORRIDOR" as const,
    areaM2: 8_000,
    safeCapacityThreshold: 30_000,
    warningThreshold: 0.70,
    dangerThreshold: 0.88,
    routeOrder: 7,
    isDestinationZone: false,
  },
  {
    code: "H",
    name: "Natepute–Pandharpur Convergence",
    archetype: "CONVERGENCE" as const,
    areaM2: 6_000,
    safeCapacityThreshold: 20_000, // Most constrained zone — highest breach risk
    warningThreshold: 0.65,
    dangerThreshold: 0.82,
    routeOrder: 8,
    isDestinationZone: true,
  },
];

// ─── Helper ─────────────────────────────────────────────────────────────────
function minsAgo(n: number): Date {
  return new Date(Date.now() - n * 60 * 1000);
}

// ─── Main seed ──────────────────────────────────────────────────────────────
async function main() {
  console.log("🌱 WariPlus seed starting...");

  // ── 1. Zones ──────────────────────────────────────────────────────────────
  console.log("  Creating 8 zones (A–H)...");
  const zones: Record<string, { id: string; safeCapacityThreshold: number; areaM2: number }> = {};

  for (const z of ZONES) {
    const zone = await prisma.zone.upsert({
      where: { code: z.code },
      update: z,
      create: z,
    });
    zones[z.code] = {
      id: zone.id,
      safeCapacityThreshold: zone.safeCapacityThreshold,
      areaM2: zone.areaM2,
    };
  }

  // ── 2. Admin user ─────────────────────────────────────────────────────────
  console.log("  Creating admin user...");
  const adminUser = await prisma.user.upsert({
    where: { email: "admin@wariplus.example.com" },
    update: {},
    create: {
      email: "admin@wariplus.example.com",
      name: "Wari Control Room",
      role: "ADMIN",
    },
  });

  // ── 3. Dindi ──────────────────────────────────────────────────────────────
  console.log("  Creating Dindi group...");
  const dindi = await prisma.dindi.upsert({
    where: { id: "seed-dindi-01" },
    update: {},
    create: {
      id: "seed-dindi-01",
      name: "Dnyaneshwar Palkhi Dindi",
      groupCount: 180,
    },
  });

  // ── 4. Leader users ───────────────────────────────────────────────────────
  console.log("  Creating 3 leader users...");
  const leaderData = [
    { phone: "+91-9876543001", name: "Ramkrishna Patil", zoneCode: "F" },
    { phone: "+91-9876543002", name: "Savita Kulkarni", zoneCode: "G" },
    { phone: "+91-9876543003", name: "Mahesh Shinde", zoneCode: "H" },
  ];

  const leaderIds: string[] = [];
  for (const l of leaderData) {
    const user = await prisma.user.upsert({
      where: { phone: l.phone },
      update: {},
      create: { phone: l.phone, name: l.name, role: "LEADER" },
    });

    const leader = await prisma.leader.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        dindiId: dindi.id,
        zoneId: zones[l.zoneCode]!.id,
        groupCount: 60,
        battery: 78,
        lastPingAt: minsAgo(2),
        status: "ONLINE",
      },
    });
    leaderIds.push(leader.id);
  }

  // ── 5. Volunteer users ────────────────────────────────────────────────────
  console.log("  Creating 2 volunteer users...");
  const volData = [
    { phone: "+91-9876543010", name: "Priya Jadhav", zoneCode: "G", skills: ["first-aid", "marathi"] },
    { phone: "+91-9876543011", name: "Arun More", zoneCode: "H", skills: ["crowd-control", "marathi"] },
  ];

  for (const v of volData) {
    const user = await prisma.user.upsert({
      where: { phone: v.phone },
      update: {},
      create: { phone: v.phone, name: v.name, role: "VOLUNTEER" },
    });
    await prisma.volunteer.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        zoneId: zones[v.zoneCode]!.id,
        skills: v.skills,
        status: "AVAILABLE",
      },
    });
  }

  // ── 6. Resources ──────────────────────────────────────────────────────────
  console.log("  Creating resources...");
  const resourceDefs = [
    { type: "AMBULANCE" as const, label: "Ambulance-01", zoneCode: "F", lat: 17.72, lng: 74.38 },
    { type: "AMBULANCE" as const, label: "Ambulance-02", zoneCode: "H", lat: 17.68, lng: 75.32 },
    { type: "FOOD_TRUCK" as const, label: "Food-Truck-01", zoneCode: "E", lat: 17.77, lng: 74.24 },
    { type: "FOOD_TRUCK" as const, label: "Food-Truck-02", zoneCode: "G", lat: 17.70, lng: 74.88 },
    { type: "WATER" as const, label: "Water-Station-01", zoneCode: "G", lat: 17.71, lng: 74.90 },
    { type: "VOLUNTEER_TEAM" as const, label: "Vol-Team-Pandharpur", zoneCode: "H", lat: 17.68, lng: 75.33 },
  ];

  const resources: Record<string, string> = {};
  for (const r of resourceDefs) {
    const res = await prisma.resource.create({
      data: {
        type: r.type,
        label: r.label,
        zoneId: zones[r.zoneCode]!.id,
        status: "AVAILABLE",
        lat: r.lat,
        lng: r.lng,
      },
    });
    resources[r.label] = res.id;
  }

  // ── 7. Crowd observations (demo scenario: Zone G building up) ─────────────
  console.log("  Creating demo crowd observations...");
  const obsZoneG = zones["G"]!;
  const obsZoneH = zones["H"]!;

  // Zone G — rising density over last 15 minutes (demo scenario)
  const gObservations = [
    { minutesAgo: 15, density: 2.1, count: 16_800 },
    { minutesAgo: 10, density: 2.4, count: 19_200 },
    { minutesAgo: 5,  density: 2.7, count: 21_600 },
    { minutesAgo: 1,  density: 2.9, count: 23_200 },
  ];

  for (const obs of gObservations) {
    await prisma.crowdObservation.create({
      data: {
        zoneId: obsZoneG.id,
        leaderId: leaderIds[1]!, // Leader in Zone G
        observedCrowdCount: obs.count,
        observedDensityM2: obs.density,
        reportingCoverage: 0.85,
        leaderPingCount: 2,
        weather: "Cloudy",
        temperatureC: 29.5,
        source: "SIMULATED",
        observedAt: minsAgo(obs.minutesAgo),
      },
    });
  }

  // Zone H — near-capacity (destination zone, most critical)
  const hObservations = [
    { minutesAgo: 14, density: 2.8, count: 16_800 },
    { minutesAgo: 9,  density: 3.1, count: 18_600 },
    { minutesAgo: 4,  density: 3.4, count: 20_400 },
    { minutesAgo: 1,  density: 3.6, count: 21_600 },
  ];

  for (const obs of hObservations) {
    await prisma.crowdObservation.create({
      data: {
        zoneId: obsZoneH.id,
        leaderId: leaderIds[2]!, // Leader in Zone H
        observedCrowdCount: obs.count,
        observedDensityM2: obs.density,
        reportingCoverage: 0.80,
        leaderPingCount: 3,
        weather: "Cloudy",
        temperatureC: 30.0,
        source: "SIMULATED",
        observedAt: minsAgo(obs.minutesAgo),
      },
    });
  }

  // Update Zone G and H status to reflect rising observations
  await prisma.zone.update({
    where: { id: obsZoneG.id },
    data: { status: "WARNING", lastObservationAt: minsAgo(1) },
  });
  await prisma.zone.update({
    where: { id: obsZoneH.id },
    data: { status: "DANGER", lastObservationAt: minsAgo(1) },
  });

  // ── 8. Demo prediction (Zone H predicted breach) ──────────────────────────
  console.log("  Creating demo prediction (Zone H breach)...");
  const capacity = obsZoneH.safeCapacityThreshold;
  await prisma.prediction.create({
    data: {
      zoneId: obsZoneH.id,
      observedDensity: 3.6,
      predictedDeltaDensity15: 0.42,
      predictedDensityT15: 4.02, // 3.6 + 0.42
      predictedCrowdT15: Math.round(4.02 * obsZoneH.areaM2), // 24_120
      predictedStatus: "DANGER",
      safeCapacity: capacity,
      confidence: "ML",
      modelVersion: "gbr-delta-v1",
      forecastHorizonMin: 15,
      breachExpectedAt: new Date(Date.now() + 8 * 60 * 1000), // ~8 min from now
    },
  });

  // ── 9. Demo incident ───────────────────────────────────────────────────────
  console.log("  Creating demo incident...");
  const incident = await prisma.incident.create({
    data: {
      zoneId: obsZoneH.id,
      reporterId: leaderIds[2]!,
      type: "MEDICAL",
      severity: "HIGH",
      status: "OPEN",
      lat: 17.682,
      lng: 75.329,
      description: "Pilgrim collapsed near Zone H entry point — possible heat exhaustion",
    },
  });

  // ── 10. Demo dispatch ──────────────────────────────────────────────────────
  console.log("  Creating demo dispatch...");
  const ambulanceId = resources["Ambulance-02"]!;
  await prisma.dispatch.create({
    data: {
      incidentId: incident.id,
      zoneId: obsZoneH.id,
      resourceId: ambulanceId,
      dispatchedBy: adminUser.id,
      etaMinutes: 6,
      status: "EN_ROUTE",
      assignedAt: minsAgo(3),
      enRouteAt: minsAgo(2),
    },
  });
  await prisma.resource.update({
    where: { id: ambulanceId },
    data: { status: "DISPATCHED" },
  });

  // ── 11. Connectivity events ────────────────────────────────────────────────
  console.log("  Creating connectivity events...");
  for (const leaderId of leaderIds) {
    await prisma.connectivityEvent.create({
      data: {
        zoneId: zones["F"]!.id,
        leaderId,
        channel: "CELLULAR",
        status: "ONLINE",
      },
    });
  }
  // Zone G shows BLE fallback
  await prisma.connectivityEvent.create({
    data: {
      zoneId: zones["G"]!.id,
      leaderId: leaderIds[1]!,
      channel: "BLE",
      status: "ONLINE",
      rssi: -72,
    },
  });

  // ── 12. Lost and Found case ────────────────────────────────────────────────
  console.log("  Creating demo lost person case...");
  await prisma.lostFoundCase.create({
    data: {
      name: "Balaji Kadam",
      age: 68,
      description: "Elderly pilgrim, white dhoti, separated from group near Zone H ghat",
      zoneId: obsZoneH.id,
      status: "OPEN",
    },
  });

  // ── 13. Task ───────────────────────────────────────────────────────────────
  console.log("  Creating volunteer task...");
  await prisma.task.create({
    data: {
      title: "Crowd flow direction — Zone H entry",
      description: "Guide pilgrims entering Zone H via north corridor to reduce bottleneck",
      zoneId: obsZoneH.id,
      status: "PENDING",
    },
  });

  // ── 14. Sample TrainingRecords (SYNTHETIC provenance) ─────────────────────
  console.log("  Creating sample training records...");
  const syntheticSamples = [
    { zoneCode: "G", density: 2.1, hour: 6, weekday: 3, weather: "Cloudy" },
    { zoneCode: "G", density: 2.9, hour: 7, weekday: 3, weather: "Cloudy" },
    { zoneCode: "H", density: 3.2, hour: 7, weekday: 3, weather: "Rainy" },
    { zoneCode: "H", density: 3.8, hour: 8, weekday: 3, weather: "Rainy" },
  ];

  for (const s of syntheticSamples) {
    await prisma.trainingRecord.create({
      data: {
        zoneId: zones[s.zoneCode]!.id,
        timestamp: minsAgo(30),
        routeDay: 13,
        hour: s.hour,
        weekday: s.weekday,
        weather: s.weather,
        temperatureC: 29.0,
        event: "Regular Walking Day",
        actualDensity: s.density,
        source: "SYNTHETIC",
      },
    });
  }

  // ── Summary ────────────────────────────────────────────────────────────────
  const counts = {
    zones: await prisma.zone.count(),
    users: await prisma.user.count(),
    leaders: await prisma.leader.count(),
    volunteers: await prisma.volunteer.count(),
    dindis: await prisma.dindi.count(),
    resources: await prisma.resource.count(),
    observations: await prisma.crowdObservation.count(),
    predictions: await prisma.prediction.count(),
    incidents: await prisma.incident.count(),
    dispatches: await prisma.dispatch.count(),
    connectivity: await prisma.connectivityEvent.count(),
    lostFound: await prisma.lostFoundCase.count(),
    tasks: await prisma.task.count(),
    trainingRecords: await prisma.trainingRecord.count(),
  };

  console.log("\n✅ Seed complete:");
  for (const [k, v] of Object.entries(counts)) {
    console.log(`   ${k.padEnd(18)} ${v}`);
  }

  console.log("\n🎯 Demo scenario ready:");
  console.log("   Zone G → WARNING (rising density, 2.9 people/m²)");
  console.log("   Zone H → DANGER  (near-capacity, 3.6 people/m², breach predicted in ~8 min)");
  console.log("   Active incident: MEDICAL / HIGH in Zone H");
  console.log("   Ambulance-02 → EN_ROUTE to Zone H");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error("❌ Seed failed:", e);
    await prisma.$disconnect();
    process.exit(1);
  });
