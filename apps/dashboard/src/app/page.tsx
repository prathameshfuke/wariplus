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
import { AlertTriangle, Flame, X, CheckCircle, Users, Ambulance } from 'lucide-react';
import { useTranslation } from '@wariplus/i18n';

export default function DashboardPage() {
  const { t } = useTranslation();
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
  }, []);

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
        title: t('toast.zoneBreachTitle', { zoneId: data.zoneId }),
        message: data.message || t('toast.zoneBreachMessage'),
        type: data.predictedStatus === 'DANGER' ? 'DANGER' : 'WARNING'
      });
      loadAllData();
    };

    const handleIncidentNew = (data: any) => {
      recordEvent('incident:new');
      setActiveAlertToast({
        title: t('toast.newIncidentTitle', { type: data.type }),
        message: data.description || t('toast.newIncidentMessage'),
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
        title: t('toast.wristbandMatchTitle'),
        message: t('toast.wristbandMatchMessage', { tag: data.bleTag }),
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
        title: t('toast.surgeInjectedTitle'),
        message: t('toast.surgeInjectedMessage'),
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
            ? 'bg-rust text-white'
            : activeAlertToast.type === 'MATCH'
              ? 'bg-sage text-white'
              : 'bg-apricot text-burnt font-bold'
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
            {/* Asymmetric hero + utility docket */}
            <div className="grid grid-cols-1 md:grid-cols-[1fr_minmax(220px,280px)] gap-4">
              {(() => {
                const dangerZone = zones.find(z => z.status === 'DANGER') || zones.find(z => z.predictedStatus === 'DANGER');
                return (
                  <div className={`rounded-xl p-6 border shadow-soft flex flex-col justify-center ${
                    dangerZone ? 'bg-rust/5 border-rust/30' : 'bg-paper border-clay'
                  }`}>
                    <h2 className="font-display text-2xl md:text-3xl text-ink leading-tight">
                      {dangerZone
                        ? t('hero.zoneAttention', { name: dangerZone.name })
                        : t('hero.allSafe')}
                    </h2>
                    <p className="text-sm text-charcoal mt-2 max-w-lg">
                      {dangerZone ? t('hero.zoneAttentionSub') : t('hero.allSafeSub')}
                    </p>
                  </div>
                );
              })()}

              <div className="flex flex-col gap-2.5">
                <div className="bg-paper border border-clay rounded-lg p-3 flex items-center gap-3">
                  <Users className="w-4 h-4 text-blueGray shrink-0" />
                  <div>
                    <div className="text-[11px] text-charcoal">{t('hero.leaders')}</div>
                    <div className="text-lg font-bold text-ink font-mono leading-tight">{stats.activeLeaders}</div>
                  </div>
                </div>

                <div className={`rounded-lg p-3 flex items-center gap-3 border ${
                  stats.openIncidents > 0 ? 'bg-rust/10 border-rust/30' : 'bg-paper border-clay'
                }`}>
                  <AlertTriangle className={`w-4 h-4 shrink-0 ${stats.openIncidents > 0 ? 'text-rust' : 'text-stone'}`} />
                  <div>
                    <div className={`text-[11px] ${stats.openIncidents > 0 ? 'text-rust' : 'text-charcoal'}`}>{t('hero.openIncidents')}</div>
                    <div className={`text-lg font-bold font-mono leading-tight ${stats.openIncidents > 0 ? 'text-rust' : 'text-ink'}`}>{stats.openIncidents}</div>
                  </div>
                </div>

                <div className="bg-paper border border-clay rounded-lg p-3 flex items-center gap-3">
                  <Ambulance className="w-4 h-4 text-sage shrink-0" />
                  <div>
                    <div className="text-[11px] text-charcoal">{t('hero.ambulances')}</div>
                    <div className="text-lg font-bold text-ink font-mono leading-tight">{stats.availableAmbulances}</div>
                  </div>
                </div>
              </div>
            </div>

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
            onViewRoster={() => setActiveTab('dindis')}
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
