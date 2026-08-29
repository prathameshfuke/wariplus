import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export const apiClient = axios.create({
  baseURL: `${API_BASE}/api/v1`,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface ZoneState {
  zoneId: string;
  code: string;
  name: string;
  status: 'SAFE' | 'WARNING' | 'DANGER';
  predictedStatus: 'SAFE' | 'WARNING' | 'DANGER';
  currentDensity: number;
  safeCapacity: number;
  areaM2: number;
  activeLeaders: number;
  lastUpdatedAt: string;
  predictedDensityT15?: number;
  predictedCrowdT15?: number;
}

export interface Incident {
  id: string;
  zoneId: string;
  type: 'MEDICAL' | 'STAMPEDE' | 'FIRE' | 'MISSING_PERSON' | 'ALTERCATION' | 'OTHER';
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: 'OPEN' | 'ACKNOWLEDGED' | 'RESOLVED';
  description?: string;
  lat?: number;
  lng?: number;
  createdAt: string;
  updatedAt: string;
  zone?: {
    id: string;
    name: string;
    code: string;
  };
  dispatches?: Dispatch[];
}

export interface Resource {
  id: string;
  type: 'AMBULANCE' | 'FOOD_TRUCK' | 'VOLUNTEER_TEAM' | 'WATER' | 'BED';
  label: string;
  status: 'AVAILABLE' | 'DISPATCHED' | 'OFFLINE';
  zoneId?: string;
  lat?: number;
  lng?: number;
  capacity?: number;
  zone?: {
    id: string;
    name: string;
    code: string;
  };
}

export interface Dispatch {
  id: string;
  incidentId?: string;
  zoneId: string;
  resourceId: string;
  etaMinutes?: number;
  status: 'PENDING' | 'EN_ROUTE' | 'ARRIVED' | 'COMPLETED' | 'CANCELLED';
  assignedAt: string;
  resource?: Resource;
  zone?: {
    id: string;
    name: string;
    code: string;
  };
}

export interface PredictionRecord {
  id: string;
  zoneId: string;
  forecastHorizonMin: number;
  observedDensity: number;
  predictedDeltaDensity15: number;
  predictedDensityT15: number;
  predictedCrowdT15: number;
  safeCapacity: number;
  predictedStatus: 'SAFE' | 'WARNING' | 'DANGER';
  confidence: 'ML' | 'EWMA_FALLBACK';
  modelVersion: string;
  createdAt: string;
  zone?: {
    id: string;
    name: string;
    code: string;
  };
}

export interface LostFoundCase {
  id: string;
  name?: string;
  age?: number;
  description: string;
  zoneId?: string;
  bleTag?: string;
  photoUrl?: string;
  status: 'OPEN' | 'FOUND' | 'CLOSED';
  createdAt: string;
  zone?: {
    id: string;
    name: string;
    code: string;
  };
}

export interface Leader {
  id: string;
  name: string;
  phone: string;
  zoneId?: string;
  isOnline: boolean;
  status: string;
  lastPingAt?: string;
  channel?: string;
  dindi?: {
    id: string;
    name: string;
    groupSize: number;
  };
  zone?: {
    id: string;
    name: string;
    code: string;
  };
}

// API functions
export async function getZones(): Promise<ZoneState[]> {
  const res = await apiClient.get('/zones');
  return res.data.data;
}

export async function getZoneAlerts(): Promise<PredictionRecord[]> {
  const res = await apiClient.get('/zones/alerts');
  return res.data.data;
}

export async function getIncidents(): Promise<Incident[]> {
  const res = await apiClient.get('/incidents');
  return res.data.data;
}

export async function createIncident(data: {
  zoneId: string;
  type: string;
  severity: string;
  description?: string;
  lat?: number;
  lng?: number;
}): Promise<Incident> {
  const res = await apiClient.post('/incidents', data);
  return res.data.data;
}

export async function patchIncidentStatus(id: string, status: 'OPEN' | 'ACKNOWLEDGED' | 'RESOLVED'): Promise<Incident> {
  const res = await apiClient.patch(`/incidents/${id}`, { status });
  return res.data.data;
}

export async function getResources(): Promise<Resource[]> {
  const res = await apiClient.get('/resources');
  return res.data.data;
}

export async function getDispatches(): Promise<Dispatch[]> {
  const res = await apiClient.get('/dispatch');
  return res.data.data;
}

export async function createDispatch(data: {
  incidentId?: string;
  zoneId: string;
  resourceId: string;
  etaMinutes?: number;
}): Promise<Dispatch> {
  const res = await apiClient.post('/dispatch', data);
  return res.data.data;
}

export async function patchDispatchStatus(id: string, status: string): Promise<Dispatch> {
  const res = await apiClient.patch(`/dispatch/${id}`, { status });
  return res.data.data;
}

export async function getPredictions(): Promise<PredictionRecord[]> {
  const res = await apiClient.get('/predictions');
  return res.data.data;
}

export async function getLostFoundCases(): Promise<LostFoundCase[]> {
  const res = await apiClient.get('/lost-found');
  return res.data.data;
}

export async function createLostFoundCase(data: {
  name?: string;
  age?: number;
  description: string;
  zoneId?: string;
  bleTag?: string;
  photoUrl?: string;
}): Promise<LostFoundCase> {
  const res = await apiClient.post('/lost-found', data);
  return res.data.data;
}

export async function patchLostFoundStatus(id: string, status: 'OPEN' | 'FOUND' | 'CLOSED'): Promise<LostFoundCase> {
  const res = await apiClient.patch(`/lost-found/${id}`, { status });
  return res.data.data;
}

export async function getConnectivity(): Promise<{ events: any[]; leaders: Leader[] }> {
  const res = await apiClient.get('/connectivity');
  return res.data.data;
}

export async function getLeaders(): Promise<Leader[]> {
  const res = await apiClient.get('/leaders');
  return res.data.data;
}

export async function getDindis(): Promise<any[]> {
  const res = await apiClient.get('/dindis');
  return res.data.data;
}

export async function createObservation(data: {
  zoneId: string;
  observedCrowdCount: number;
  observedDensityM2: number;
  source: 'CELLULAR' | 'BLE' | 'SMS' | 'SIMULATED';
  observedAt: string;
}): Promise<any> {
  const res = await apiClient.post('/observations', data);
  return res.data.data;
}
