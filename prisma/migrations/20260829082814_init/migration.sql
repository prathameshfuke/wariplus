-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'LEADER', 'VOLUNTEER');

-- CreateEnum
CREATE TYPE "ZoneStatus" AS ENUM ('SAFE', 'WARNING', 'DANGER');

-- CreateEnum
CREATE TYPE "ZoneArchetype" AS ENUM ('ORIGIN', 'CORRIDOR', 'HALT', 'CONVERGENCE');

-- CreateEnum
CREATE TYPE "LeaderStatus" AS ENUM ('ONLINE', 'STALE', 'OFFLINE');

-- CreateEnum
CREATE TYPE "VolunteerStatus" AS ENUM ('AVAILABLE', 'ASSIGNED', 'OFFLINE');

-- CreateEnum
CREATE TYPE "IncidentType" AS ENUM ('MEDICAL', 'STAMPEDE', 'FIRE', 'MISSING_PERSON', 'ALTERCATION', 'OTHER');

-- CreateEnum
CREATE TYPE "Severity" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');

-- CreateEnum
CREATE TYPE "IncidentStatus" AS ENUM ('OPEN', 'ACKNOWLEDGED', 'RESOLVED');

-- CreateEnum
CREATE TYPE "ResourceType" AS ENUM ('AMBULANCE', 'FOOD_TRUCK', 'VOLUNTEER_TEAM', 'WATER', 'BED');

-- CreateEnum
CREATE TYPE "ResourceStatus" AS ENUM ('AVAILABLE', 'DISPATCHED', 'OFFLINE');

-- CreateEnum
CREATE TYPE "DispatchStatus" AS ENUM ('PENDING', 'EN_ROUTE', 'ARRIVED', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "ObsSource" AS ENUM ('CELLULAR', 'BLE', 'SMS', 'SIMULATED');

-- CreateEnum
CREATE TYPE "ConnChannel" AS ENUM ('CELLULAR', 'BLE', 'SMS');

-- CreateEnum
CREATE TYPE "ConnStatus" AS ENUM ('ONLINE', 'DEGRADED', 'OFFLINE');

-- CreateEnum
CREATE TYPE "LostStatus" AS ENUM ('OPEN', 'FOUND', 'CLOSED');

-- CreateEnum
CREATE TYPE "TaskStatus" AS ENUM ('PENDING', 'IN_PROGRESS', 'DONE');

-- CreateEnum
CREATE TYPE "DataSource" AS ENUM ('KAGGLE', 'SYNTHETIC', 'REAL_PING');

-- CreateEnum
CREATE TYPE "PredConf" AS ENUM ('ML', 'EWMA_FALLBACK');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "phone" TEXT,
    "email" TEXT,
    "name" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "zones" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "archetype" "ZoneArchetype" NOT NULL,
    "areaM2" DOUBLE PRECISION NOT NULL,
    "safeCapacityThreshold" DOUBLE PRECISION NOT NULL,
    "warningThreshold" DOUBLE PRECISION NOT NULL DEFAULT 0.70,
    "dangerThreshold" DOUBLE PRECISION NOT NULL DEFAULT 0.90,
    "routeOrder" INTEGER NOT NULL,
    "isDestinationZone" BOOLEAN NOT NULL DEFAULT false,
    "status" "ZoneStatus" NOT NULL DEFAULT 'SAFE',
    "predictedStatus" "ZoneStatus",
    "lastObservationAt" TIMESTAMP(3),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "zones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dindis" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "groupCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "dindis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "leaders" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "dindiId" TEXT,
    "zoneId" TEXT,
    "groupCount" INTEGER NOT NULL DEFAULT 0,
    "battery" INTEGER,
    "lastPingAt" TIMESTAMP(3),
    "status" "LeaderStatus" NOT NULL DEFAULT 'OFFLINE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "leaders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "volunteers" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "zoneId" TEXT,
    "skills" TEXT[],
    "status" "VolunteerStatus" NOT NULL DEFAULT 'OFFLINE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "volunteers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "crowd_observations" (
    "id" TEXT NOT NULL,
    "zoneId" TEXT NOT NULL,
    "leaderId" TEXT,
    "observedCrowdCount" INTEGER NOT NULL,
    "observedDensityM2" DOUBLE PRECISION NOT NULL,
    "reportingCoverage" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "leaderPingCount" INTEGER NOT NULL DEFAULT 1,
    "estimatedGroupSize" INTEGER,
    "inflow" DOUBLE PRECISION,
    "outflow" DOUBLE PRECISION,
    "meanVelocityMps" DOUBLE PRECISION,
    "weather" TEXT,
    "temperatureC" DOUBLE PRECISION,
    "source" "ObsSource" NOT NULL,
    "bleMessageId" TEXT,
    "observedAt" TIMESTAMP(3) NOT NULL,
    "syncedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "crowd_observations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "predictions" (
    "id" TEXT NOT NULL,
    "zoneId" TEXT NOT NULL,
    "observedDensity" DOUBLE PRECISION NOT NULL,
    "predictedDeltaDensity15" DOUBLE PRECISION NOT NULL,
    "predictedDensityT15" DOUBLE PRECISION NOT NULL,
    "predictedCrowdT15" INTEGER NOT NULL,
    "predictedStatus" "ZoneStatus" NOT NULL,
    "safeCapacity" DOUBLE PRECISION NOT NULL,
    "confidence" "PredConf" NOT NULL,
    "modelVersion" TEXT NOT NULL DEFAULT 'unknown',
    "forecastHorizonMin" INTEGER NOT NULL DEFAULT 15,
    "breachExpectedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "predictions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "incidents" (
    "id" TEXT NOT NULL,
    "zoneId" TEXT NOT NULL,
    "reporterId" TEXT,
    "type" "IncidentType" NOT NULL,
    "severity" "Severity" NOT NULL,
    "status" "IncidentStatus" NOT NULL DEFAULT 'OPEN',
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "description" TEXT,
    "resolvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "incidents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "resources" (
    "id" TEXT NOT NULL,
    "type" "ResourceType" NOT NULL,
    "label" TEXT NOT NULL,
    "zoneId" TEXT,
    "status" "ResourceStatus" NOT NULL DEFAULT 'AVAILABLE',
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "capacity" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "resources_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dispatches" (
    "id" TEXT NOT NULL,
    "incidentId" TEXT,
    "zoneId" TEXT NOT NULL,
    "resourceId" TEXT NOT NULL,
    "dispatchedBy" TEXT,
    "etaMinutes" INTEGER,
    "status" "DispatchStatus" NOT NULL DEFAULT 'PENDING',
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "enRouteAt" TIMESTAMP(3),
    "arrivedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "dispatches_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lost_found_cases" (
    "id" TEXT NOT NULL,
    "reporterId" TEXT,
    "name" TEXT,
    "age" INTEGER,
    "description" TEXT NOT NULL,
    "zoneId" TEXT,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "bleTag" TEXT,
    "photoUrl" TEXT,
    "status" "LostStatus" NOT NULL DEFAULT 'OPEN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "lost_found_cases_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "connectivity_events" (
    "id" TEXT NOT NULL,
    "zoneId" TEXT NOT NULL,
    "leaderId" TEXT,
    "channel" "ConnChannel" NOT NULL,
    "status" "ConnStatus" NOT NULL,
    "rssi" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "connectivity_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tasks" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "zoneId" TEXT,
    "volunteerId" TEXT,
    "status" "TaskStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tasks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "training_records" (
    "id" TEXT NOT NULL,
    "zoneId" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL,
    "routeDay" INTEGER,
    "hour" INTEGER,
    "weekday" INTEGER,
    "weather" TEXT,
    "temperatureC" DOUBLE PRECISION,
    "event" TEXT,
    "actualDensity" DOUBLE PRECISION NOT NULL,
    "source" "DataSource" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "training_records_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_phone_key" ON "users"("phone");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_role_idx" ON "users"("role");

-- CreateIndex
CREATE UNIQUE INDEX "zones_code_key" ON "zones"("code");

-- CreateIndex
CREATE UNIQUE INDEX "zones_routeOrder_key" ON "zones"("routeOrder");

-- CreateIndex
CREATE INDEX "zones_routeOrder_idx" ON "zones"("routeOrder");

-- CreateIndex
CREATE INDEX "zones_status_idx" ON "zones"("status");

-- CreateIndex
CREATE UNIQUE INDEX "leaders_userId_key" ON "leaders"("userId");

-- CreateIndex
CREATE INDEX "leaders_zoneId_idx" ON "leaders"("zoneId");

-- CreateIndex
CREATE INDEX "leaders_status_idx" ON "leaders"("status");

-- CreateIndex
CREATE INDEX "leaders_status_lastPingAt_idx" ON "leaders"("status", "lastPingAt");

-- CreateIndex
CREATE UNIQUE INDEX "volunteers_userId_key" ON "volunteers"("userId");

-- CreateIndex
CREATE INDEX "volunteers_zoneId_idx" ON "volunteers"("zoneId");

-- CreateIndex
CREATE INDEX "volunteers_status_idx" ON "volunteers"("status");

-- CreateIndex
CREATE INDEX "crowd_observations_zoneId_observedAt_idx" ON "crowd_observations"("zoneId", "observedAt" DESC);

-- CreateIndex
CREATE INDEX "crowd_observations_leaderId_syncedAt_idx" ON "crowd_observations"("leaderId", "syncedAt" DESC);

-- CreateIndex
CREATE INDEX "crowd_observations_source_idx" ON "crowd_observations"("source");

-- CreateIndex
CREATE UNIQUE INDEX "crowd_observations_bleMessageId_key" ON "crowd_observations"("bleMessageId");

-- CreateIndex
CREATE INDEX "predictions_zoneId_createdAt_idx" ON "predictions"("zoneId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "predictions_predictedStatus_idx" ON "predictions"("predictedStatus");

-- CreateIndex
CREATE INDEX "incidents_zoneId_status_idx" ON "incidents"("zoneId", "status");

-- CreateIndex
CREATE INDEX "incidents_status_createdAt_idx" ON "incidents"("status", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "incidents_type_severity_idx" ON "incidents"("type", "severity");

-- CreateIndex
CREATE INDEX "resources_status_idx" ON "resources"("status");

-- CreateIndex
CREATE INDEX "resources_zoneId_status_idx" ON "resources"("zoneId", "status");

-- CreateIndex
CREATE INDEX "dispatches_resourceId_status_idx" ON "dispatches"("resourceId", "status");

-- CreateIndex
CREATE INDEX "dispatches_zoneId_status_idx" ON "dispatches"("zoneId", "status");

-- CreateIndex
CREATE INDEX "dispatches_incidentId_idx" ON "dispatches"("incidentId");

-- CreateIndex
CREATE INDEX "lost_found_cases_status_idx" ON "lost_found_cases"("status");

-- CreateIndex
CREATE INDEX "lost_found_cases_bleTag_idx" ON "lost_found_cases"("bleTag");

-- CreateIndex
CREATE INDEX "connectivity_events_zoneId_createdAt_idx" ON "connectivity_events"("zoneId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "connectivity_events_leaderId_channel_createdAt_idx" ON "connectivity_events"("leaderId", "channel", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "tasks_volunteerId_status_idx" ON "tasks"("volunteerId", "status");

-- CreateIndex
CREATE INDEX "tasks_zoneId_status_idx" ON "tasks"("zoneId", "status");

-- CreateIndex
CREATE INDEX "training_records_zoneId_source_idx" ON "training_records"("zoneId", "source");

-- CreateIndex
CREATE INDEX "training_records_source_timestamp_idx" ON "training_records"("source", "timestamp");

-- CreateIndex
CREATE INDEX "training_records_zoneId_timestamp_idx" ON "training_records"("zoneId", "timestamp" DESC);

-- AddForeignKey
ALTER TABLE "leaders" ADD CONSTRAINT "leaders_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leaders" ADD CONSTRAINT "leaders_dindiId_fkey" FOREIGN KEY ("dindiId") REFERENCES "dindis"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leaders" ADD CONSTRAINT "leaders_zoneId_fkey" FOREIGN KEY ("zoneId") REFERENCES "zones"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "volunteers" ADD CONSTRAINT "volunteers_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "volunteers" ADD CONSTRAINT "volunteers_zoneId_fkey" FOREIGN KEY ("zoneId") REFERENCES "zones"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crowd_observations" ADD CONSTRAINT "crowd_observations_zoneId_fkey" FOREIGN KEY ("zoneId") REFERENCES "zones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crowd_observations" ADD CONSTRAINT "crowd_observations_leaderId_fkey" FOREIGN KEY ("leaderId") REFERENCES "leaders"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "predictions" ADD CONSTRAINT "predictions_zoneId_fkey" FOREIGN KEY ("zoneId") REFERENCES "zones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "incidents" ADD CONSTRAINT "incidents_zoneId_fkey" FOREIGN KEY ("zoneId") REFERENCES "zones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "incidents" ADD CONSTRAINT "incidents_reporterId_fkey" FOREIGN KEY ("reporterId") REFERENCES "leaders"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "resources" ADD CONSTRAINT "resources_zoneId_fkey" FOREIGN KEY ("zoneId") REFERENCES "zones"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dispatches" ADD CONSTRAINT "dispatches_incidentId_fkey" FOREIGN KEY ("incidentId") REFERENCES "incidents"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dispatches" ADD CONSTRAINT "dispatches_zoneId_fkey" FOREIGN KEY ("zoneId") REFERENCES "zones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dispatches" ADD CONSTRAINT "dispatches_resourceId_fkey" FOREIGN KEY ("resourceId") REFERENCES "resources"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lost_found_cases" ADD CONSTRAINT "lost_found_cases_zoneId_fkey" FOREIGN KEY ("zoneId") REFERENCES "zones"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "connectivity_events" ADD CONSTRAINT "connectivity_events_zoneId_fkey" FOREIGN KEY ("zoneId") REFERENCES "zones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_zoneId_fkey" FOREIGN KEY ("zoneId") REFERENCES "zones"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_volunteerId_fkey" FOREIGN KEY ("volunteerId") REFERENCES "volunteers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "training_records" ADD CONSTRAINT "training_records_zoneId_fkey" FOREIGN KEY ("zoneId") REFERENCES "zones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
