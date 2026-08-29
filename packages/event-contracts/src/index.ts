import type { 
  ZoneStatus,
  LeaderStatus,
  IncidentType,
  Severity,
  IncidentStatus,
  DispatchStatus,
  ResourceStatus,
  ConnChannel,
  ConnStatus,
  LostStatus,
  TaskStatus,
  PredConf
} from '@prisma/client';

/**
 * WariPlus — Realtime Event Contract
 * 
 * Central registry of all Socket.io event names and their payload types.
 * Both the Node API (emitter) and React/React Native clients (listeners)
 * must import from this package to ensure strict type safety over websockets.
 */

export const Events = {
  // Zone
  ZONE_UPDATE: 'zone:update',
  ZONE_PREDICTION: 'zone:prediction',
  ZONE_ALERT: 'zone:alert',

  // Leader
  LEADER_ONLINE: 'leader:online',
  LEADER_OFFLINE: 'leader:offline',
  LEADER_STALE: 'leader:stale',

  // Incident
  INCIDENT_NEW: 'incident:new',
  INCIDENT_UPDATED: 'incident:updated',
  INCIDENT_RESOLVED: 'incident:resolved',

  // Dispatch
  DISPATCH_CREATED: 'dispatch:created',
  DISPATCH_UPDATED: 'dispatch:updated',

  // Resources & Others
  RESOURCE_UPDATED: 'resource:updated',
  CONNECTIVITY_UPDATED: 'connectivity:updated',
  TASK_UPDATED: 'task:updated',
  LOSTFOUND_MATCH: 'lostfound:match'
} as const;

export type EventName = typeof Events[keyof typeof Events];

// ─── Zone Events ─────────────────────────────────────────────────────────────

export interface ZoneUpdatePayload {
  zoneId: string;
  status: ZoneStatus;
  currentDensity: number;
  leaderCount: number;
  updatedAt: string;
}

export interface ZonePredictionPayload {
  zoneId: string;
  predictedStatus: ZoneStatus;
  predictedDensityT15: number;
  predictedCrowdT15: number;
  breachExpectedAt: string | null;
  confidence: PredConf;
}

export interface ZoneAlertPayload {
  zoneId: string;
  alertType: 'DANGER_PREDICTED' | 'WARNING_PREDICTED' | 'CAPACITY_BREACHED';
  predictedStatus: ZoneStatus;
  message: string;
  triggeredAt: string;
}

// ─── Leader Events ───────────────────────────────────────────────────────────

export interface LeaderOnlinePayload {
  leaderId: string;
  zoneId: string | null;
  lastPingAt: string;
}

export interface LeaderOfflinePayload {
  leaderId: string;
  zoneId: string | null;
}

export interface LeaderStalePayload {
  leaderId: string;
  zoneId: string | null;
  lastPingAt: string;
  minutesSinceLastPing: number;
}

// ─── Incident Events ─────────────────────────────────────────────────────────

export interface IncidentNewPayload {
  incidentId: string;
  zoneId: string;
  type: IncidentType;
  severity: Severity;
  description: string | null;
  createdAt: string;
}

export interface IncidentUpdatedPayload {
  incidentId: string;
  zoneId: string;
  status: IncidentStatus;
  updatedAt: string;
}

export interface IncidentResolvedPayload {
  incidentId: string;
  zoneId: string;
  resolvedAt: string;
}

// ─── Dispatch Events ─────────────────────────────────────────────────────────

export interface DispatchCreatedPayload {
  dispatchId: string;
  incidentId: string | null;
  zoneId: string;
  resourceId: string;
  etaMinutes: number | null;
}

export interface DispatchUpdatedPayload {
  dispatchId: string;
  zoneId: string;
  resourceId: string;
  status: DispatchStatus;
  updatedAt: string;
}

// ─── Resource, Connectivity, Task, LostFound ─────────────────────────────────

export interface ResourceUpdatedPayload {
  resourceId: string;
  zoneId: string | null;
  status: ResourceStatus;
}

export interface ConnectivityUpdatedPayload {
  zoneId: string;
  leaderId: string | null;
  channel: ConnChannel;
  status: ConnStatus;
  rssi: number | null;
}

export interface TaskUpdatedPayload {
  taskId: string;
  zoneId: string | null;
  volunteerId: string | null;
  status: TaskStatus;
}

export interface LostFoundMatchPayload {
  caseId: string;
  bleTag: string;
  matchedAt: string;
}

// ─── Server-to-Client Event Map ──────────────────────────────────────────────
export interface ServerToClientEvents {
  [Events.ZONE_UPDATE]: (payload: ZoneUpdatePayload) => void;
  [Events.ZONE_PREDICTION]: (payload: ZonePredictionPayload) => void;
  [Events.ZONE_ALERT]: (payload: ZoneAlertPayload) => void;
  
  [Events.LEADER_ONLINE]: (payload: LeaderOnlinePayload) => void;
  [Events.LEADER_OFFLINE]: (payload: LeaderOfflinePayload) => void;
  [Events.LEADER_STALE]: (payload: LeaderStalePayload) => void;
  
  [Events.INCIDENT_NEW]: (payload: IncidentNewPayload) => void;
  [Events.INCIDENT_UPDATED]: (payload: IncidentUpdatedPayload) => void;
  [Events.INCIDENT_RESOLVED]: (payload: IncidentResolvedPayload) => void;
  
  [Events.DISPATCH_CREATED]: (payload: DispatchCreatedPayload) => void;
  [Events.DISPATCH_UPDATED]: (payload: DispatchUpdatedPayload) => void;
  
  [Events.RESOURCE_UPDATED]: (payload: ResourceUpdatedPayload) => void;
  [Events.CONNECTIVITY_UPDATED]: (payload: ConnectivityUpdatedPayload) => void;
  [Events.TASK_UPDATED]: (payload: TaskUpdatedPayload) => void;
  [Events.LOSTFOUND_MATCH]: (payload: LostFoundMatchPayload) => void;
}

// ─── Client-to-Server Event Map ──────────────────────────────────────────────
export interface ClientToServerEvents {
  // Clients currently only listen, they send data via REST HTTP API.
  // Room joining happens securely during handshake based on JWT roles.
}
