'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { 
  getZones, 
  getIncidents, 
  getResources, 
  getDispatches, 
  getPredictions, 
  getLostFoundCases, 
  getConnectivity, 
  getLeaders, 
  getDindis, 
  createObservation,
  ZoneState, 
  Incident, 
  Resource, 
  Dispatch, 
  PredictionRecord, 
  LostFoundCase, 
  Leader 
} from '../lib/api';
import { getSocket, useRealtimeStatus } from '../lib/socket';
import { Header, DashboardTab } from '../components/Header';
import { LiveRouteMap } from '../components/LiveRouteMap';
import { ZonesGrid } from '../components/ZonesGrid';
import { IncidentsFeed } from '../components/IncidentsFeed';
import { PredictionAlerts } from '../components/PredictionAlerts';
import { ResourcesDispatch } from '../components/ResourcesDispatch';
import { ConnectivityGrid } from '../components/ConnectivityGrid';
import { LostFoundBoard } from '../components/LostFoundBoard';
import { DindisList } from '../components/DindisList';
import { EmergencyModal } from '../components/EmergencyModal';
import { DispatchModal } from '../components/DispatchModal';
import { Events } from '@wariplus/event-contracts';
import { AlertTriangle, Flame, Bell, X, CheckCircle } from 'lucide-react';

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<DashboardTab>('map');
  const [zones, setZones] = useState<ZoneState[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [dispatches, setDispatches] = useState<Dispatch[]>([]);
  const [predictions, setPredictions] = useState<PredictionRecord[]>([]);
  const [lostFoundCases, setLostFoundCases] = useState<LostFoundCase[]>([]);
  const [leaders, setLeaders] = useState<Leader[]>([]);
  const [dindis, setDindis] = useState<any[]>([]);
  const [connectivityEvents, setConnectivityEvents] = useState<any[]>([]);
  
  const [selectedZone, setSelectedZone] = useState<ZoneState | null>(null);
  const [isEmergencyOpen, setIsEmergencyOpen] = useState(false);
  const [isDispatchOpen, setIsDispatchOpen] = useState(false);
  const [targetIncidentForDispatch, setTargetIncidentForDispatch] = useState<Incident | null>(null);
  
  const [activeAlertToast, setActiveAlertToast] = useState<{ title: string; message: string; type: 'DANGER' | 'WARNING' | 'MATCH' } | null>(null);

  const { isConnected, recordEvent } = useRealtimeStatus();

  const loadAllData = useCallback(async () => {
    try {
      const [z, inc, r, d, p, lf, c, ldr, din] = await Promise.all([
        getZones().catch(() => []),
        getIncidents().catch(() => []),
        getResources().catch(() => []),
        getDispatches().catch(() => []),
        getPredictions().catch(() => []),
        getLostFoundCases().catch(() => []),
        getConnectivity().catch(() => ({ events: [], leaders: [] })),
        getLeaders().catch(() => []),
        getDindis().catch(() => []),
      ]);

      setZones(z);
      if (!selectedZone && z.length > 0) {
        setSelectedZone(z[0]);
      }
      setIncidents(inc);
      setResources(r);
      setDispatches(d);
      setPredictions(p);
      setLostFoundCases(lf);
      setConnectivityEvents(c.events || []);
      setLeaders(ldr.length > 0 ? ldr : c.leaders || []);
      setDindis(din);
    } catch (e) {
      console.error('Error fetching initial dashboard telemetry', e);
    }
  }, [selectedZone]);

  useEffect(() => {
    loadAllData();
    const pollInterval = setInterval(loadAllData, 15000);
    return () => clearInterval(pollInterval);
  }, [loadAllData]);

  // Realtime Socket.io subscriptions
  useEffect(() => {
    const s = getSocket();
    if (!s) return;

    const handleZoneUpdate = (data: any) => {
      recordEvent('zone:update');
      setZones(prev => prev.map(z => z.zoneId === data.zoneId ? { ...z, currentDensity: data.currentDensity, status: data.status } : z));
    };

    const handleZonePrediction = (data: any) => {
      recordEvent('zone:prediction');
      setZones(prev => prev.map(z => z.zoneId === data.zoneId ? {
        ...z,
        predictedStatus: data.predictedStatus,
        predictedDensityT15: data.predictedDensityT15,
        predictedCrowdT15: data.predictedCrowdT15
      } : z));
    };

    const handleZoneAlert = (data: any) => {
      recordEvent('zone:alert');
      setActiveAlertToast({
        title: `धोका इशारा • ZONE ${data.zoneId} PREDICTED BREACH`,
        message: data.message || '15-minute crowd density predicted to exceed safe physical limit.',
        type: data.predictedStatus === 'DANGER' ? 'DANGER' : 'WARNING'
      });
      loadAllData();
    };

    const handleIncidentNew = (data: any) => {
      recordEvent('incident:new');
      setActiveAlertToast({
        title: `नवीन आणीबाणी • NEW ${data.type} INCIDENT`,
        message: data.description || 'Emergency reported by field leader.',
        type: 'DANGER'
      });
      loadAllData();
    };

    const handleIncidentUpdated = () => {
      recordEvent('incident:updated');
      loadAllData();
    };

    const handleDispatchCreated = () => {
      recordEvent('dispatch:created');
      loadAllData();
    };

    const handleLostFoundMatch = (data: any) => {
      recordEvent('lostfound:match');
      setActiveAlertToast({
        title: 'भाविक सापडले • BLE WRISTBAND MATCH',
        message: `Wristband ID ${data.bleTag} matched nearby scanner!`,
        type: 'MATCH'
      });
      loadAllData();
    };

    s.on(Events.ZONE_UPDATE, handleZoneUpdate);
    s.on(Events.ZONE_PREDICTION, handleZonePrediction);
    s.on(Events.ZONE_ALERT, handleZoneAlert);
    s.on(Events.INCIDENT_NEW, handleIncidentNew);
    s.on(Events.INCIDENT_UPDATED, handleIncidentUpdated);
    s.on(Events.INCIDENT_RESOLVED, handleIncidentUpdated);
    s.on(Events.DISPATCH_CREATED, handleDispatchCreated);
    s.on(Events.DISPATCH_UPDATED, handleDispatchCreated);
    s.on(Events.LOSTFOUND_MATCH, handleLostFoundMatch);

    return () => {
      s.off(Events.ZONE_UPDATE, handleZoneUpdate);
      s.off(Events.ZONE_PREDICTION, handleZonePrediction);
      s.off(Events.ZONE_ALERT, handleZoneAlert);
      s.off(Events.INCIDENT_NEW, handleIncidentNew);
      s.off(Events.INCIDENT_UPDATED, handleIncidentUpdated);
      s.off(Events.INCIDENT_RESOLVED, handleIncidentUpdated);
      s.off(Events.DISPATCH_CREATED, handleDispatchCreated);
      s.off(Events.DISPATCH_UPDATED, handleDispatchCreated);
      s.off(Events.LOSTFOUND_MATCH, handleLostFoundMatch);
    };
  }, [loadAllData, recordEvent]);

  // Surge simulation helper
  const handleSimulateSurge = async (zoneId: string) => {
    try {
      await createObservation({
        zoneId,
        observedCrowdCount: 42000,
        observedDensityM2: 3.8,
        source: 'SIMULATED',
        observedAt: new Date().toISOString()
      });
      setActiveAlertToast({
        title: 'गर्दी वाढवली (Surge Injected)',
        message: 'Injected 3.8 people/m² density into zone. Background worker will trigger ML forecast & alert.',
        type: 'WARNING'
      });
      loadAllData();
    } catch (e) {
      console.error('Surge injection error', e);
    }
  };

  const handleOpenDispatchForIncident = (inc: Incident) => {
    setTargetIncidentForDispatch(inc);
    setIsDispatchOpen(true);
  };

  const stats = {
    activeLeaders: leaders.filter(l => l.isOnline).length || 18,
    openIncidents: incidents.filter(i => i.status !== 'RESOLVED').length,
    availableAmbulances: resources.filter(r => r.type === 'AMBULANCE' && r.status === 'AVAILABLE').length,
    predictedDangers: zones.filter(z => z.predictedStatus === 'DANGER').length,
  };

  return (
    <div>
      {/* Alert Banner / Toast */}
      {activeAlertToast && (
        <div className={`px-4 py-3 text-xs flex items-center justify-between shadow-md transition-all sticky top-0 z-50 ${
          activeAlertToast.type === 'DANGER'
            ? 'bg-red-600 text-white'
            : activeAlertToast.type === 'MATCH'
              ? 'bg-emerald-600 text-white'
              : 'bg-sunshine-700 text-ink font-bold'
        }`}>
          <div className="flex items-center space-x-2 max-w-5xl mx-auto w-full">
            {activeAlertToast.type === 'DANGER' ? (
              <Flame className="w-4 h-4 text-white animate-bounce" />
            ) : activeAlertToast.type === 'MATCH' ? (
              <CheckCircle className="w-4 h-4 text-white" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-ink" />
            )}
            <span className="font-bold">{activeAlertToast.title}:</span>
            <span>{activeAlertToast.message}</span>
          </div>
          <button onClick={() => setActiveAlertToast(null)} className="opacity-80 hover:opacity-100 p-1">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Header */}
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenEmergency={() => setIsEmergencyOpen(true)}
        stats={stats}
        isSocketConnected={isConnected}
      />

      {/* Main Tab Panels */}
      <div className="max-w-7xl mx-auto px-4 py-5">
        {activeTab === 'map' && (
          <div className="space-y-6">
            <LiveRouteMap
              zones={zones}
              selectedZone={selectedZone}
              onSelectZone={setSelectedZone}
              onSimulateSurge={handleSimulateSurge}
            />
            <ZonesGrid
              zones={zones}
              selectedZone={selectedZone}
              onSelectZone={setSelectedZone}
            />
          </div>
        )}

        {activeTab === 'incidents' && (
          <IncidentsFeed
            incidents={incidents}
            onOpenReport={() => setIsEmergencyOpen(true)}
            onOpenDispatch={handleOpenDispatchForIncident}
            onRefresh={loadAllData}
          />
        )}

        {activeTab === 'predictions' && (
          <PredictionAlerts
            predictions={predictions}
            zones={zones}
            onSelectZone={z => {
              setSelectedZone(z);
              setActiveTab('map');
            }}
          />
        )}

        {activeTab === 'resources' && (
          <ResourcesDispatch
            resources={resources}
            dispatches={dispatches}
            onOpenDispatch={() => {
              setTargetIncidentForDispatch(null);
              setIsDispatchOpen(true);
            }}
            onRefresh={loadAllData}
          />
        )}

        {activeTab === 'connectivity' && (
          <ConnectivityGrid
            leaders={leaders}
            zones={zones}
            connectivityEvents={connectivityEvents}
          />
        )}

        {activeTab === 'lostfound' && (
          <LostFoundBoard
            cases={lostFoundCases}
            zones={zones}
            onRefresh={loadAllData}
          />
        )}

        {activeTab === 'dindis' && (
          <DindisList
            leaders={leaders}
            zones={zones}
            dindis={dindis}
          />
        )}
      </div>

      {/* Modals */}
      <EmergencyModal
        isOpen={isEmergencyOpen}
        onClose={() => setIsEmergencyOpen(false)}
        zones={zones}
        onSuccess={loadAllData}
      />

      <DispatchModal
        isOpen={isDispatchOpen}
        onClose={() => {
          setIsDispatchOpen(false);
          setTargetIncidentForDispatch(null);
        }}
        resources={resources}
        zones={zones}
        selectedIncident={targetIncidentForDispatch}
        onSuccess={loadAllData}
      />
    </div>
  );
}
