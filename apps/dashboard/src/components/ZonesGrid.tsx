'use client';

import React from 'react';
import { ZoneState } from '../lib/api';
import {
  Users,
  Flame,
  CheckCircle,
} from 'lucide-react';
import { useTranslation, TranslateFn } from '@wariplus/i18n';

interface ZonesGridProps {
  zones: ZoneState[];
  selectedZone: ZoneState | null;
  onSelectZone: (zone: ZoneState) => void;
}

function densityRatio(zone: ZoneState) {
  const maxSafeDensity = zone.safeCapacity / zone.areaM2;
  return Math.min(100, Math.round((zone.currentDensity / maxSafeDensity) * 100));
}

function isDangerZone(zone: ZoneState) {
  return zone.status === 'DANGER' || zone.predictedStatus === 'DANGER';
}

function isWarningZone(zone: ZoneState) {
  return zone.status === 'WARNING' || zone.predictedStatus === 'WARNING';
}

const ZoneCard: React.FC<{
  zone: ZoneState;
  isSelected: boolean;
  onSelectZone: (zone: ZoneState) => void;
  large?: boolean;
  t: TranslateFn;
}> = ({ zone, isSelected, onSelectZone, large, t }) => {
  const isDanger = isDangerZone(zone);
  const isWarning = isWarningZone(zone);
  const ratio = densityRatio(zone);

  return (
    <div
      onClick={() => onSelectZone(zone)}
      className={`animate-card-enter rounded-lg transition-all cursor-pointer border ${large ? 'p-5' : 'p-3.5'} ${
        isSelected
          ? 'border-ember bg-apricot/40 shadow-soft ring-2 ring-ember/20'
          : isDanger
            ? 'border-rust bg-rust/5 hover:border-rust'
            : isWarning
              ? 'border-burnt/50 bg-apricot/25 hover:border-burnt'
              : 'border-clay bg-paper hover:border-stone hover:shadow-soft'
      }`}
    >
      {/* Card Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center space-x-2">
          <span className={`${large ? 'w-9 h-9 text-sm' : 'w-7 h-7 text-xs'} rounded-md font-mono font-bold flex items-center justify-center ${
            isDanger ? 'bg-rust text-white' : isWarning ? 'bg-burnt text-white' : 'bg-ink text-white'
          }`}>
            {zone.code}
          </span>
          <div>
            <h4 className={`${large ? 'text-sm' : 'text-xs'} font-bold text-ink truncate max-w-[160px]`} title={zone.name}>
              {zone.name}
            </h4>
            <span className="text-[10px] text-stone font-mono">
              {zone.areaM2.toLocaleString()} m²
            </span>
          </div>
        </div>

        <div className="flex flex-col items-end">
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
            zone.status === 'DANGER'
              ? 'bg-rust/10 text-rust border-rust/40'
              : zone.status === 'WARNING'
                ? 'bg-apricot text-burnt border-burnt/40'
                : 'bg-sage/10 text-sage border-sage/40'
          }`}>
            {zone.status}
          </span>
        </div>
      </div>

      {/* Density Bar */}
      <div className={large ? 'mt-4' : 'mt-3'}>
        <div className="flex items-center justify-between text-[11px] mb-1">
          <span className="text-charcoal font-medium">{t('zones.load')}:</span>
          <span className="font-mono font-bold text-ink">
            {zone.currentDensity} / {(zone.safeCapacity / zone.areaM2).toFixed(1)} <span className="text-[9px] text-stone">/m²</span>
          </span>
        </div>
        <div className={`w-full ${large ? 'h-2.5' : 'h-2'} bg-clay rounded-full overflow-hidden`}>
          <div
            className={`h-full rounded-full transition-all ${
              ratio > 85 ? 'bg-rust' : ratio > 60 ? 'bg-burnt' : 'bg-sage'
            }`}
            style={{ width: `${Math.max(5, ratio)}%` }}
          />
        </div>
      </div>

      {/* ML 15-min Forecast Tag */}
      <div className="mt-2.5 pt-2 border-t border-clay flex items-center justify-between text-[10px]">
        <span className="text-charcoal flex items-center gap-1">
          <Users className="w-3 h-3 text-stone" />
          <span className="font-mono">{zone.activeLeaders}</span>
          <span>{t('zones.leadersShort')}</span>
        </span>

        {zone.predictedStatus !== 'SAFE' ? (
          <span className="flex items-center gap-1 font-bold text-burnt bg-apricot px-1.5 py-0.5 rounded border border-burnt/30">
            <Flame className="w-3 h-3 text-burnt animate-pulse" />
            <span>{t('zones.forecast15m')}: {zone.predictedStatus}</span>
          </span>
        ) : (
          <span className="text-sage flex items-center gap-1 font-medium">
            <CheckCircle className="w-3 h-3" />
            <span>{t('zones.forecast15m')}: {t('status.safe').toUpperCase()}</span>
          </span>
        )}
      </div>
    </div>
  );
};

export const ZonesGrid: React.FC<ZonesGridProps> = ({
  zones,
  selectedZone,
  onSelectZone
}) => {
  const { t } = useTranslation();
  const dangerZones = zones.filter(isDangerZone);
  const otherZones = zones.filter(z => !isDangerZone(z));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-ink flex items-center gap-2">
          <span>{t('zones.sectionTitle')}</span>
          <span className="text-xs bg-clay text-ink px-2 py-0.5 rounded-full font-mono border border-clay">
            {zones.length} {t('zones.activeZones')}
          </span>
        </h3>
      </div>

      {/* Asymmetric layout: danger zones get a larger, first-position treatment */}
      {dangerZones.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {dangerZones.map(zone => (
            <ZoneCard
              key={zone.zoneId}
              zone={zone}
              isSelected={selectedZone?.zoneId === zone.zoneId}
              onSelectZone={onSelectZone}
              large
              t={t}
            />
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
        {otherZones.map(zone => (
          <ZoneCard
            key={zone.zoneId}
            zone={zone}
            isSelected={selectedZone?.zoneId === zone.zoneId}
            onSelectZone={onSelectZone}
            t={t}
          />
        ))}
      </div>
    </div>
  );
};
