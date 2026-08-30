'use client';

import React, { useMemo } from 'react';
import { PredictionRecord, ZoneState } from '../lib/api';
import {
  Flame,
  AlertTriangle,
  Activity,
  ShieldCheck
} from 'lucide-react';
import { useTranslation } from '@wariplus/i18n';

interface PredictionAlertsProps {
  predictions: PredictionRecord[];
  zones: ZoneState[];
  onSelectZone: (zone: ZoneState) => void;
}

const severityRank: Record<string, number> = { DANGER: 2, WARNING: 1, SAFE: 0 };

export const PredictionAlerts: React.FC<PredictionAlertsProps> = ({
  predictions,
  zones,
  onSelectZone
}) => {
  const { t } = useTranslation();
  // Most recent prediction per zone, ranked by severity then magnitude of predicted change
  const rankedForecasts = useMemo(() => {
    const latestByZone = new Map<string, PredictionRecord>();
    for (const p of predictions) {
      const existing = latestByZone.get(p.zoneId);
      if (!existing || new Date(p.createdAt) > new Date(existing.createdAt)) {
        latestByZone.set(p.zoneId, p);
      }
    }

    return Array.from(latestByZone.values())
      .filter(p => p.predictedStatus !== 'SAFE')
      .sort((a, b) => {
        const rankDiff = severityRank[b.predictedStatus] - severityRank[a.predictedStatus];
        if (rankDiff !== 0) return rankDiff;
        return Math.abs(b.predictedDeltaDensity15) - Math.abs(a.predictedDeltaDensity15);
      });
  }, [predictions]);

  return (
    <div className="space-y-4">
      <div className="bg-paper border border-clay rounded-xl p-4 shadow-soft">
        <div className="flex items-center justify-between border-b border-clay pb-2 mb-3">
          <h3 className="text-sm font-bold text-ink flex items-center gap-2">
            <Activity className="w-4 h-4 text-ember" />
            <span>{t('predictions.sectionTitle')}</span>
          </h3>
          <span className="text-xs bg-clay text-ink font-mono font-bold px-2 py-0.5 rounded-full">
            {rankedForecasts.length} {t('predictions.forwardLooking').toUpperCase()}
          </span>
        </div>

        {rankedForecasts.length === 0 ? (
          <div className="py-8 text-center">
            <ShieldCheck className="w-6 h-6 text-sage mx-auto mb-2" />
            <p className="text-xs font-semibold text-ink">{t('predictions.allSafeTitle')}</p>
            <p className="text-xs text-charcoal mt-1">
              {t('predictions.allSafeSub')}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {rankedForecasts.map(pred => {
              const zone = zones.find(z => z.zoneId === pred.zoneId);
              const isDanger = pred.predictedStatus === 'DANGER';
              const isHighConfidence = pred.confidence === 'ML';

              return (
                <div
                  key={pred.id}
                  onClick={() => zone && onSelectZone(zone)}
                  className={`p-3 rounded-lg border flex items-center justify-between cursor-pointer transition-colors ${
                    isDanger
                      ? 'bg-rust/5 border-rust/30 hover:bg-rust/10'
                      : 'bg-apricot/25 border-burnt/30 hover:bg-apricot/40'
                  }`}
                >
                  <div className="flex items-center space-x-2.5">
                    <span className={`w-7 h-7 rounded font-mono font-bold text-xs flex items-center justify-center text-white ${
                      isDanger ? 'bg-rust' : 'bg-burnt'
                    }`}>
                      {pred.zone?.code || zone?.code || '?'}
                    </span>
                    <div>
                      <div className="text-xs font-bold text-ink flex items-center gap-1.5">
                        {isDanger ? (
                          <Flame className="w-3.5 h-3.5 text-rust" />
                        ) : (
                          <AlertTriangle className="w-3.5 h-3.5 text-burnt" />
                        )}
                        <span>
                          {t('predictions.likelyIn', {
                            zone: pred.zone?.name || zone?.name || pred.zoneId.slice(0, 6),
                            status: pred.predictedStatus,
                            minutes: String(pred.forecastHorizonMin),
                          })}
                        </span>
                      </div>
                      <div className="text-[11px] text-charcoal font-mono mt-0.5">
                        {pred.observedDensity.toFixed(2)} /m² ➔ {(pred.observedDensity + pred.predictedDeltaDensity15).toFixed(2)} /m²
                      </div>
                    </div>
                  </div>

                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    isHighConfidence ? 'bg-sage/10 text-sage' : 'bg-stone/15 text-charcoal'
                  }`}>
                    {isHighConfidence ? t('predictions.highConfidence') : t('predictions.moderateConfidence')}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
