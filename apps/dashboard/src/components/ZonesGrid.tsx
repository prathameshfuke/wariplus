'use client';

import React from 'react';
import { ZoneState } from '../lib/api';
import { 
  Users, 
  Flame, 
  TrendingUp, 
  Clock, 
  AlertCircle, 
  CheckCircle, 
  ShieldAlert,
  ArrowRight
} from 'lucide-react';

interface ZonesGridProps {
  zones: ZoneState[];
  selectedZone: ZoneState | null;
  onSelectZone: (zone: ZoneState) => void;
}

export const ZonesGrid: React.FC<ZonesGridProps> = ({
  zones,
  selectedZone,
  onSelectZone
}) => {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-ink flex items-center gap-2">
          <span>सर्व कार्यरत झोन तपशील • 8 Operational Corridor Zones</span>
          <span className="text-xs bg-cream-deeper text-ink px-2 py-0.5 rounded-full font-mono border border-beige-deep">
            {zones.length} Active Zones
          </span>
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {zones.map((zone) => {
          const isSelected = selectedZone?.zoneId === zone.zoneId;
          const isDanger = zone.status === 'DANGER' || zone.predictedStatus === 'DANGER';
          const isWarning = zone.status === 'WARNING' || zone.predictedStatus === 'WARNING';
          
          // Density ratio
          const maxSafeDensity = zone.safeCapacity / zone.areaM2;
          const ratio = Math.min(100, Math.round((zone.currentDensity / maxSafeDensity) * 100));

          return (
            <div
              key={zone.zoneId}
              onClick={() => onSelectZone(zone)}
              className={`rounded-xl p-3.5 transition-all cursor-pointer border ${
                isSelected
                  ? 'border-primary bg-cream-light shadow-md ring-2 ring-primary/20'
                  : isDanger
                    ? 'border-red-300 bg-red-50/40 hover:border-red-400'
                    : isWarning
                      ? 'border-amber-300 bg-amber-50/40 hover:border-amber-400'
                      : 'border-hairline-soft bg-canvas hover:border-beige-deep hover:shadow-xs'
              }`}
            >
              {/* Card Header */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center space-x-2">
                  <span className={`w-7 h-7 rounded-md font-mono font-bold text-xs flex items-center justify-center ${
                    isDanger ? 'bg-red-600 text-white' : isWarning ? 'bg-sunshine-700 text-white' : 'bg-zinc-800 text-white'
                  }`}>
                    {zone.code}
                  </span>
                  <div>
                    <h4 className="text-xs font-bold text-ink truncate max-w-[130px]" title={zone.name}>
                      {zone.name}
                    </h4>
                    <span className="text-[10px] text-steel font-mono">
                      {zone.areaM2.toLocaleString()} m²
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-end">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    zone.status === 'DANGER'
                      ? 'bg-red-100 text-red-800 border-red-300'
                      : zone.status === 'WARNING'
                        ? 'bg-amber-100 text-amber-800 border-amber-300'
                        : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                  }`}>
                    {zone.status}
                  </span>
                </div>
              </div>

              {/* Density Bar */}
              <div className="mt-3">
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span className="text-steel font-medium">घनता भार (Load):</span>
                  <span className="font-mono font-bold text-ink">
                    {zone.currentDensity} / {maxSafeDensity.toFixed(1)} <span className="text-[9px] text-steel">/m²</span>
                  </span>
                </div>
                <div className="w-full h-2 bg-hairline rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all ${
                      ratio > 85 ? 'bg-red-600' : ratio > 60 ? 'bg-amber-500' : 'bg-emerald-500'
                    }`}
                    style={{ width: `${Math.max(5, ratio)}%` }}
                  />
                </div>
              </div>

              {/* ML 15-min Forecast Tag */}
              <div className="mt-2.5 pt-2 border-t border-hairline-soft flex items-center justify-between text-[10px]">
                <span className="text-steel flex items-center gap-1">
                  <Users className="w-3 h-3 text-steel" />
                  <span>{zone.activeLeaders} प्रमुख</span>
                </span>

                {zone.predictedStatus !== 'SAFE' ? (
                  <span className="flex items-center gap-1 font-bold text-primary bg-cream px-1.5 py-0.5 rounded border border-beige-deep">
                    <Flame className="w-3 h-3 text-primary animate-pulse" />
                    <span>१५ मि: {zone.predictedStatus}</span>
                  </span>
                ) : (
                  <span className="text-emerald-700 flex items-center gap-1 font-medium">
                    <CheckCircle className="w-3 h-3" />
                    <span>१५ मि: SAFE</span>
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
