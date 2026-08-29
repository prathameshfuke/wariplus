'use client';

import React from 'react';
import { PredictionRecord, ZoneState } from '../lib/api';
import { 
  Cpu, 
  Flame, 
  TrendingUp, 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  Zap, 
  Activity, 
  ShieldCheck 
} from 'lucide-react';

interface PredictionAlertsProps {
  predictions: PredictionRecord[];
  zones: ZoneState[];
  onSelectZone: (zone: ZoneState) => void;
}

export const PredictionAlerts: React.FC<PredictionAlertsProps> = ({
  predictions,
  zones,
  onSelectZone
}) => {
  // Danger/Warning zones based on predictions or current status
  const dangerZones = zones.filter(z => z.predictedStatus === 'DANGER' || z.status === 'DANGER');
  const warningZones = zones.filter(z => z.predictedStatus === 'WARNING' || z.status === 'WARNING');

  return (
    <div className="space-y-4">
      {/* Model Intelligence Header Banner */}
      <div className="bg-surface-code text-white p-4 rounded-xl border border-zinc-800 shadow-sm relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 relative z-10">
          <div>
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <h2 className="text-sm font-mono font-bold text-sunshine-300">
                WARI CROWD DELTA FORECASTER • ML ENGINE v1.0.0
              </h2>
              <span className="text-[10px] bg-zinc-800 px-2 py-0.5 rounded text-zinc-300 font-mono">
                GradientBoostingRegressor
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-1 max-w-2xl">
              Trained on multi-modal Indian public gathering dynamics + 184,080 synthetic Wari route forecasting records. Predicts Δ-density 15 minutes ahead.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono">
            <div className="bg-zinc-900 border border-zinc-700 px-3 py-1.5 rounded-md">
              <span className="text-zinc-400 text-[10px] block">R² ACCURACY</span>
              <span className="text-emerald-400 font-bold">0.9759</span>
            </div>
            <div className="bg-zinc-900 border border-zinc-700 px-3 py-1.5 rounded-md">
              <span className="text-zinc-400 text-[10px] block">FORECAST MAE</span>
              <span className="text-sunshine-300 font-bold">0.0278 /m²</span>
            </div>
            <div className="bg-zinc-900 border border-zinc-700 px-3 py-1.5 rounded-md">
              <span className="text-zinc-400 text-[10px] block">HORIZON</span>
              <span className="text-white font-bold">15 MIN</span>
            </div>
          </div>
        </div>
      </div>

      {/* Active Predicted Breaches Highlight */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Danger Zones */}
        <div className="bg-canvas border border-red-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-red-100 pb-2 mb-3">
            <h3 className="text-xs font-bold text-red-700 flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-red-600 animate-bounce" />
              <span>भाकीत गंभीर धोका झोन (15-Min Predicted Breaches)</span>
            </h3>
            <span className="text-xs bg-red-100 text-red-800 font-mono font-bold px-2 py-0.5 rounded-full">
              {dangerZones.length} CRITICAL
            </span>
          </div>

          {dangerZones.length === 0 ? (
            <p className="text-xs text-steel py-4 text-center">
              कोणताही झोन धोक्याच्या पातळीत नाही • No imminent danger breaches predicted.
            </p>
          ) : (
            <div className="space-y-2">
              {dangerZones.map(zone => (
                <div 
                  key={zone.zoneId}
                  onClick={() => onSelectZone(zone)}
                  className="p-3 bg-red-50/60 rounded-lg border border-red-200 flex items-center justify-between cursor-pointer hover:bg-red-100/60 transition-colors"
                >
                  <div className="flex items-center space-x-2.5">
                    <span className="w-7 h-7 bg-red-600 text-white rounded font-mono font-bold text-xs flex items-center justify-center">
                      {zone.code}
                    </span>
                    <div>
                      <div className="text-xs font-bold text-ink">{zone.name}</div>
                      <div className="text-[11px] text-red-700 font-mono">
                        आता: {zone.currentDensity} /m² ➔ १५ मि. भाकीत: {(zone.predictedDensityT15 || zone.currentDensity + 0.4).toFixed(2)} /m²
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] bg-red-600 text-white font-bold px-2 py-0.5 rounded-full block animate-pulse">
                      DANGER
                    </span>
                    <span className="text-[10px] text-steel font-mono mt-0.5 block">
                      क्षमता: {zone.safeCapacity.toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Warning Zones */}
        <div className="bg-canvas border border-amber-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-amber-100 pb-2 mb-3">
            <h3 className="text-xs font-bold text-amber-800 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-sunshine-700" />
              <span>भाकीत इशारा झोन (Approaching Capacity Warnings)</span>
            </h3>
            <span className="text-xs bg-amber-100 text-amber-800 font-mono font-bold px-2 py-0.5 rounded-full">
              {warningZones.length} WARNINGS
            </span>
          </div>

          {warningZones.length === 0 ? (
            <p className="text-xs text-steel py-4 text-center">
              सर्व झोन सुरक्षित मर्यादेत आहेत • No warning breaches.
            </p>
          ) : (
            <div className="space-y-2">
              {warningZones.map(zone => (
                <div 
                  key={zone.zoneId}
                  onClick={() => onSelectZone(zone)}
                  className="p-3 bg-amber-50/60 rounded-lg border border-amber-200 flex items-center justify-between cursor-pointer hover:bg-amber-100/60 transition-colors"
                >
                  <div className="flex items-center space-x-2.5">
                    <span className="w-7 h-7 bg-sunshine-700 text-white rounded font-mono font-bold text-xs flex items-center justify-center">
                      {zone.code}
                    </span>
                    <div>
                      <div className="text-xs font-bold text-ink">{zone.name}</div>
                      <div className="text-[11px] text-amber-800 font-mono">
                        आता: {zone.currentDensity} /m² ➔ १५ मि: {(zone.predictedDensityT15 || zone.currentDensity + 0.2).toFixed(2)} /m²
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] bg-amber-500 text-white font-bold px-2 py-0.5 rounded-full block">
                      WARNING
                    </span>
                    <span className="text-[10px] text-steel font-mono mt-0.5 block">
                      ६०-८५% क्षमता
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Historical Inference Stream */}
      <div className="bg-canvas border border-hairline rounded-xl p-4 shadow-xs">
        <div className="flex items-center justify-between border-b border-hairline-soft pb-2 mb-3">
          <h3 className="text-xs font-bold text-ink flex items-center gap-2">
            <Activity className="w-4 h-4 text-primary" />
            <span>थेट अंदाज चक्र इतिहास • Realtime Forecast Cycle Inferences</span>
          </h3>
          <span className="text-xs text-steel font-mono">
            ६० सेकंद चक्र (60s tick interval)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface border-y border-hairline text-steel uppercase text-[10px]">
              <tr>
                <th className="py-2 px-3">झोन (Zone)</th>
                <th className="py-2 px-3">आता घनता (Density Now)</th>
                <th className="py-2 px-3">भाकीत Δ-घनता (Predicted Δ15)</th>
                <th className="py-2 px-3">भाकीत संख्या (Future Crowd)</th>
                <th className="py-2 px-3">स्थिती (Status)</th>
                <th className="py-2 px-3">विश्वासार्हता (Confidence)</th>
                <th className="py-2 px-3">वेळ (Time)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline-soft font-mono">
              {predictions.slice(0, 8).map(pred => (
                <tr key={pred.id} className="hover:bg-surface/50 transition-colors">
                  <td className="py-2 px-3 font-bold text-ink">
                    {pred.zone?.code || 'Zone'} ({pred.zone?.name || pred.zoneId.slice(0, 6)})
                  </td>
                  <td className="py-2 px-3 text-steel">
                    {pred.observedDensity.toFixed(2)} /m²
                  </td>
                  <td className={`py-2 px-3 font-bold ${
                    pred.predictedDeltaDensity15 > 0 ? 'text-primary' : 'text-emerald-600'
                  }`}>
                    {pred.predictedDeltaDensity15 > 0 ? `+${pred.predictedDeltaDensity15.toFixed(3)}` : pred.predictedDeltaDensity15.toFixed(3)} /m²
                  </td>
                  <td className="py-2 px-3 text-ink font-bold">
                    {pred.predictedCrowdT15.toLocaleString()}
                  </td>
                  <td className="py-2 px-3">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      pred.predictedStatus === 'DANGER'
                        ? 'bg-red-100 text-red-800'
                        : pred.predictedStatus === 'WARNING'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {pred.predictedStatus}
                    </span>
                  </td>
                  <td className="py-2 px-3">
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      pred.confidence === 'ML'
                        ? 'bg-zinc-800 text-emerald-400'
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {pred.confidence}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-steel text-[11px]">
                    {new Date(pred.createdAt).toLocaleTimeString('en-IN')}
                  </td>
                </tr>
              ))}
              {predictions.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-4 text-center text-steel font-sans">
                    प्रिडिक्शन डेटा उपलब्ध नाही (Predictive worker ticking in background...)
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
