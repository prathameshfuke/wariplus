
import { z } from 'zod';

export const loginSchema = z.object({
  phone: z.string().optional(),
  email: z.string().optional(),
  password: z.string().optional(),
  otp: z.string().optional()
}).refine(data => (data.phone && data.otp) || (data.email && data.password), { message: "Either phone/otp or email/password required" });

export const devLoginSchema = z.object({
  phone: z.string().min(1),
  role: z.enum(['LEADER', 'VOLUNTEER'])
});

export const patchZoneSchema = z.object({
  safeCapacityThreshold: z.number().optional(),
  warningThreshold: z.number().optional(),
  dangerThreshold: z.number().optional(),
  isActive: z.boolean().optional()
});

export const observationSchema = z.object({
  zoneId: z.string(),
  observedCrowdCount: z.number(),
  observedDensityM2: z.number(),
  reportingCoverage: z.number().optional(),
  leaderPingCount: z.number().optional(),
  estimatedGroupSize: z.number().optional(),
  inflow: z.number().optional(),
  outflow: z.number().optional(),
  meanVelocityMps: z.number().optional(),
  weather: z.string().optional(),
  temperatureC: z.number().optional(),
  source: z.enum(['CELLULAR', 'BLE', 'SMS', 'SIMULATED']),
  bleMessageId: z.string().optional(),
  observedAt: z.string().datetime()
});

export const bleSyncSchema = z.object({
  observations: z.array(observationSchema)
});

export const incidentCreateSchema = z.object({
  zoneId: z.string(),
  type: z.enum(['MEDICAL', 'STAMPEDE', 'FIRE', 'MISSING_PERSON', 'ALTERCATION', 'OTHER']),
  severity: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
  description: z.string().optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  bleMessageId: z.string().optional()
});

export const bleIncidentSyncSchema = z.object({
  incidents: z.array(incidentCreateSchema)
});

export const incidentPatchSchema = z.object({
  status: z.enum(['OPEN', 'ACKNOWLEDGED', 'RESOLVED']),
  description: z.string().optional()
});

export const dispatchCreateSchema = z.object({
  incidentId: z.string().optional(),
  zoneId: z.string(),
  resourceId: z.string(),
  etaMinutes: z.number().optional()
});

export const dispatchPatchSchema = z.object({
  status: z.enum(['PENDING', 'EN_ROUTE', 'ARRIVED', 'COMPLETED', 'CANCELLED'])
});

export const resourceCreateSchema = z.object({
  type: z.enum(['AMBULANCE', 'FOOD_TRUCK', 'VOLUNTEER_TEAM', 'WATER', 'BED']),
  label: z.string(),
  zoneId: z.string().optional(),
  capacity: z.number().optional()
});

export const resourcePatchSchema = z.object({
  status: z.enum(['AVAILABLE', 'DISPATCHED', 'OFFLINE']).optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  zoneId: z.string().optional()
});

export const lostFoundCreateSchema = z.object({
  name: z.string().optional(),
  age: z.number().optional(),
  description: z.string(),
  zoneId: z.string().optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  bleTag: z.string().optional(),
  photoUrl: z.string().optional()
});

export const connectivityHeartbeatSchema = z.object({
  zoneId: z.string(),
  channel: z.enum(['CELLULAR', 'BLE', 'SMS']),
  status: z.enum(['ONLINE', 'DEGRADED', 'OFFLINE']),
  rssi: z.number().optional()
});

export const trainingSchema = z.object({
  zoneId: z.string(),
  timestamp: z.string().datetime(),
  actualDensity: z.number(),
  source: z.enum(['KAGGLE', 'SYNTHETIC', 'REAL_PING']),
  weather: z.string().optional(),
  temperatureC: z.number().optional()
});
