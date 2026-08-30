'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { ZoneState } from '../lib/api';
import {
  Users,
  Flame,
  TrendingUp,
  CheckCircle2,
  Navigation,
  Compass
} from 'lucide-react';

const LeafletMap = dynamic(() => import('./LeafletMap'), {
  ssr: false,
  loading: () => (
    <div className="h-[420px] w-full rounded-lg border border-clay bg-paper flex items-center justify-center text-xs text-stone">
      नकाशा लोड होत आहे... (Loading map)
    </div>
  ),
});

interface LiveRouteMapProps {
  zones: ZoneState[];
  selectedZone: ZoneState | null;
  onSelectZone: (zone: ZoneState) => void;
  onSimulateSurge?: (zoneId: string) => void;
}

const getStatusBadge = (status: 'SAFE' | 'WARNING' | 'DANGER') => {
  switch (status) {
    case 'DANGER':
      return 'bg-rust/10 text-rust border-rust/40';
    case 'WARNING':
      return 'bg-apricot text-burnt border-burnt/40';
    default:
      return 'bg-sage/10 text-sage border-sage/40';
  }
};

export const LiveRouteMap: React.FC<LiveRouteMapProps> = ({
  zones,
  selectedZone,
  onSelectZone,
  onSimulateSurge
}) => {
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'DANGER' | 'WARNING' | 'SAFE'>('ALL');

  const filteredZones = zones.filter(z => {
    if (filterStatus === 'ALL') return true;
    return z.status === filterStatus || z.predictedStatus === filterStatus;
  });

  return (
    <div className="space-y-4">
      {/* Route Corridor Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-paper p-3 rounded-lg border border-clay shadow-soft">
        <div className="flex items-center space-x-2">
          <Navigation className="w-4 h-4 text-ember" />
          <h2 className="text-sm font-bold text-ink">
            आषाढी वारी २५० किमी मार्ग नियंत्रण नकाशा • 250km Operational Pilgrimage Corridor
          </h2>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center space-x-1.5 text-xs">
          <span className="text-charcoal mr-1 font-medium">Filter:</span>
          {(['ALL', 'DANGER', 'WARNING', 'SAFE'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-colors border ${
                filterStatus === st
                  ? 'bg-ink text-white border-ink'
                  : 'bg-paper text-charcoal border-clay hover:bg-cream'
              }`}
            >
              {st === 'ALL' && 'All Zones (सर्व)'}
              {st === 'DANGER' && 'Danger (धोका)'}
              {st === 'WARNING' && 'Warning (इशारा)'}
              {st === 'SAFE' && 'Safe (सुरक्षित)'}
            </button>
          ))}
        </div>
      </div>

      {/* Leaflet Route Map */}
      <div className="bg-paper rounded-xl border border-clay p-4 relative overflow-hidden shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-charcoal mb-3 border-b border-clay pb-2">
          <div className="flex items-center space-x-2">
            <Compass className="w-3.5 h-3.5 text-ember" />
            <span className="font-medium text-ink">आळंदी (Alandi) ➔ पंढरपूर (Pandharpur) मुख्य पालखी महामार्ग</span>
          </div>
          <div className="flex items-center space-x-4">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-sage inline-block" /> Safe (&lt;60%)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-burnt inline-block" /> Warning (60-85%)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rust inline-block animate-pulse" /> Danger (&gt;85% or 15m Breach)
            </span>
          </div>
        </div>

        <LeafletMap
          zones={filteredZones}
          allZones={zones}
          selectedZone={selectedZone}
          onSelectZone={onSelectZone}
        />
      </div>

      {/* Selected Zone Deep Dive Drawer / Panel — only renders on an explicit selection */}
      {selectedZone && (
        <div className="bg-paper border border-ember rounded-xl p-4 shadow-soft">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-clay pb-3">
            <div className="flex items-center space-x-3">
              <span className="w-9 h-9 rounded-lg bg-ember text-white flex items-center justify-center font-mono font-bold text-base">
                {selectedZone.code}
              </span>
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="text-base font-bold text-ink">
                    झोन {selectedZone.code} — {selectedZone.name}
                  </h3>
                  <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${getStatusBadge(selectedZone.status)}`}>
                    STATUS: {selectedZone.status}
                  </span>
                  {selectedZone.predictedStatus !== selectedZone.status && (
                    <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${getStatusBadge(selectedZone.predictedStatus)} flex items-center gap-1`}>
                      <Flame className="w-3 h-3 text-ember" />
                      PREDICTED (15m): {selectedZone.predictedStatus}
                    </span>
                  )}
                </div>
                <p className="text-xs text-charcoal mt-0.5">
                  क्षेत्रफळ: {selectedZone.areaM2.toLocaleString()} m² • सुरक्षित क्षमता (Safe Capacity): {selectedZone.safeCapacity.toLocaleString()} भाविक
                </p>
              </div>
            </div>

            {/* Quick Actions for Selected Zone */}
            <div className="flex items-center gap-2">
              {onSimulateSurge && (
                <button
                  onClick={() => onSimulateSurge(selectedZone.zoneId)}
                  className="bg-burnt hover:bg-rust text-white text-xs font-semibold px-3 py-1.5 rounded-md shadow-soft transition-colors flex items-center gap-1.5"
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>कृत्रिम गर्दी वाढवा (Simulate Surge)</span>
                </button>
              )}
            </div>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3">
            <div className="bg-cream p-3 rounded-lg border border-clay">
              <div className="text-[11px] text-charcoal font-medium">सध्याची घनता (Observed Density)</div>
              <div className="text-xl font-bold font-mono text-ink mt-0.5">
                {selectedZone.currentDensity} <span className="text-xs font-normal text-charcoal">people/m²</span>
              </div>
              <div className="text-[10px] text-charcoal mt-1 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-sage" />
                थेट सेन्सर व लीडर पिंग
              </div>
            </div>

            <div className="bg-paper p-3 rounded-lg border border-clay">
              <div className="text-[11px] text-charcoal font-medium">१५-मि. भाकीत (ML Forecast Density)</div>
              <div className={`text-xl font-bold font-mono mt-0.5 ${
                (selectedZone.predictedDensityT15 || selectedZone.currentDensity) > 2.5 ? 'text-rust' : 'text-ember'
              }`}>
                {(selectedZone.predictedDensityT15 || selectedZone.currentDensity + 0.3).toFixed(2)}{' '}
                <span className="text-xs font-normal text-charcoal">people/m²</span>
              </div>
              <div className="text-[10px] text-ember mt-1 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                Gradient Boosting Δ-Density
              </div>
            </div>

            <div className="bg-paper p-3 rounded-lg border border-clay">
              <div className="text-[11px] text-charcoal font-medium">अंदाजित गर्दी संख्या (Crowd Estimate)</div>
              <div className="text-xl font-bold font-mono text-ink mt-0.5">
                {selectedZone.predictedCrowdT15
                  ? selectedZone.predictedCrowdT15.toLocaleString()
                  : Math.round(selectedZone.currentDensity * selectedZone.areaM2).toLocaleString()}
              </div>
              <div className="text-[10px] text-charcoal mt-1">
                मर्यादा: {selectedZone.safeCapacity.toLocaleString()}
              </div>
            </div>

            <div className="bg-paper p-3 rounded-lg border border-clay">
              <div className="text-[11px] text-charcoal font-medium">सक्रिय दिंडी प्रमुख (Active Leaders)</div>
              <div className="text-xl font-bold font-mono text-ink mt-0.5">
                {selectedZone.activeLeaders}
              </div>
              <div className="text-[10px] text-sage mt-1 flex items-center gap-1">
                <Users className="w-3 h-3" /> BLE Mesh + Cellular Sync
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
