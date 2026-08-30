'use client';

import React, { useMemo } from 'react';
import { Leader, ZoneState } from '../lib/api';
import {
  Wifi,
  Bluetooth,
  MessageSquare,
  Activity,
  CheckCircle2,
  Radio,
  ArrowRight,
  AlertTriangle
} from 'lucide-react';
import { useTranslation } from '@wariplus/i18n';

interface ConnectivityEvent {
  id?: string;
  zoneId: string;
  leaderId?: string | null;
  channel: 'CELLULAR' | 'BLE' | 'SMS' | string;
  status: 'ONLINE' | 'DEGRADED' | 'OFFLINE' | string;
  createdAt: string;
  zone?: { id: string; name: string; code: string };
}

interface ConnectivityGridProps {
  leaders: Leader[];
  zones: ZoneState[];
  connectivityEvents: ConnectivityEvent[];
  onViewRoster?: () => void;
}

const CHANNEL_META: Record<string, { icon: React.ReactNode; labelKey: string }> = {
  CELLULAR: { icon: <Wifi className="w-4 h-4" />, labelKey: 'connectivity.cellular' },
  BLE: { icon: <Bluetooth className="w-4 h-4" />, labelKey: 'connectivity.bleMesh' },
  SMS: { icon: <MessageSquare className="w-4 h-4" />, labelKey: 'connectivity.smsOnly' },
};

export const ConnectivityGrid: React.FC<ConnectivityGridProps> = ({
  leaders,
  zones,
  connectivityEvents,
  onViewRoster
}) => {
  const { t } = useTranslation();
  const onlineCount = leaders.filter(l => l.isOnline).length;
  const meshCoveragePct = leaders.length > 0 ? Math.round((onlineCount / leaders.length) * 100) : null;

  // Channel distribution: latest connectivity event per leader (real telemetry, not a fabricated split)
  const channelCounts = useMemo(() => {
    const latestByLeader = new Map<string, ConnectivityEvent>();
    for (const ev of connectivityEvents) {
      if (!ev.leaderId) continue;
      const existing = latestByLeader.get(ev.leaderId);
      if (!existing || new Date(ev.createdAt) > new Date(existing.createdAt)) {
        latestByLeader.set(ev.leaderId, ev);
      }
    }
    const counts: Record<string, number> = { CELLULAR: 0, BLE: 0, SMS: 0 };
    for (const ev of latestByLeader.values()) {
      if (counts[ev.channel] !== undefined) counts[ev.channel] += 1;
    }
    return { counts, sampledLeaders: latestByLeader.size };
  }, [connectivityEvents]);

  // Degraded zones: computed for real from the latest connectivity event per zone
  const degradedZones = useMemo(() => {
    const latestByZone = new Map<string, ConnectivityEvent>();
    for (const ev of connectivityEvents) {
      const existing = latestByZone.get(ev.zoneId);
      if (!existing || new Date(ev.createdAt) > new Date(existing.createdAt)) {
        latestByZone.set(ev.zoneId, ev);
      }
    }
    return Array.from(latestByZone.values())
      .filter(ev => ev.status === 'DEGRADED' || ev.status === 'OFFLINE')
      .map(ev => ({
        code: ev.zone?.code || zones.find(z => z.zoneId === ev.zoneId)?.code || '?',
        name: ev.zone?.name || zones.find(z => z.zoneId === ev.zoneId)?.name || ev.zoneId,
        status: ev.status,
      }));
  }, [connectivityEvents, zones]);

  return (
    <div className="space-y-4">
      {/* Top Protocol Status Banner */}
      <div className="bg-paper border border-clay rounded-xl p-4 shadow-soft">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-clay pb-3">
          <div>
            <h2 className="text-base font-bold text-ink flex items-center gap-2">
              <Radio className="w-4 h-4 text-ember animate-pulse" />
              <span>{t('connectivityGrid.sectionTitle')}</span>
            </h2>
            <p className="text-xs text-charcoal mt-0.5">
              {t('connectivityGrid.subtitle')}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {meshCoveragePct !== null ? (
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full border flex items-center gap-1 ${
                meshCoveragePct >= 80 ? 'bg-sage/10 text-sage border-sage/30' : 'bg-apricot text-burnt border-burnt/30'
              }`}>
                <CheckCircle2 className="w-3.5 h-3.5" />
                {meshCoveragePct}% {t('connectivityGrid.meshCoverage')} ({t('connectivityGrid.leadersFraction', { online: String(onlineCount), total: String(leaders.length) })})
              </span>
            ) : (
              <span className="text-xs text-stone">{t('connectivityGrid.noTelemetry')}</span>
            )}
          </div>
        </div>

        {/* Channel Distribution (real telemetry, aggregate only) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3">
          {(['CELLULAR', 'BLE', 'SMS'] as const).map(channel => (
            <div key={channel} className="bg-cream p-3 rounded-lg border border-clay flex items-start space-x-3">
              <div className="w-8 h-8 rounded bg-ember/10 text-ember flex items-center justify-center shrink-0">
                {CHANNEL_META[channel].icon}
              </div>
              <div>
                <div className="text-[11px] text-charcoal font-medium">{t(CHANNEL_META[channel].labelKey)}</div>
                <div className="text-lg font-bold text-ink font-display mt-0.5">
                  {channelCounts.counts[channel]}
                </div>
                <p className="text-[10px] text-stone mt-0.5">
                  {t('connectivity.leadersOnChannel')}
                </p>
              </div>
            </div>
          ))}
        </div>

        {channelCounts.sampledLeaders === 0 && (
          <p className="text-[11px] text-stone mt-2">
            {t('connectivity.noChannelTelemetry')}
          </p>
        )}
      </div>

      {/* Degraded zones callout — only shown when real telemetry indicates degradation */}
      {degradedZones.length > 0 && (
        <div className="bg-apricot/30 border border-burnt/30 rounded-xl p-4 shadow-soft">
          <h3 className="text-xs font-bold text-burnt mb-2 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4" />
            <span>{t('connectivity.degradedZones')}</span>
          </h3>
          <div className="flex flex-wrap gap-2">
            {degradedZones.map(z => (
              <span key={z.code} className="text-[11px] font-mono font-bold bg-paper border border-burnt/30 text-burnt px-2 py-1 rounded">
                {z.code} — {z.name} ({z.status})
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Link to full leader roster rather than duplicating DindisList's table */}
      {onViewRoster && (
        <button
          onClick={onViewRoster}
          className="flex items-center gap-1.5 text-xs font-semibold text-ember hover:text-burnt transition-colors"
        >
          <Activity className="w-3.5 h-3.5" />
          <span>{t('connectivity.viewRoster')}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};
