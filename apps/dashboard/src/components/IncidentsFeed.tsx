'use client';

import React, { useState } from 'react';
import { Incident, Resource, patchIncidentStatus } from '../lib/api';
import { 
  AlertTriangle, 
  Flame, 
  HeartPulse, 
  UserX, 
  ShieldAlert, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  Ambulance, 
  Plus, 
  ArrowUpRight 
} from 'lucide-react';

interface IncidentsFeedProps {
  incidents: Incident[];
  onOpenReport: () => void;
  onOpenDispatch: (incident: Incident) => void;
  onRefresh: () => void;
}

export const IncidentsFeed: React.FC<IncidentsFeedProps> = ({
  incidents,
  onOpenReport,
  onOpenDispatch,
  onRefresh,
}) => {
  const [filter, setFilter] = useState<'ALL' | 'OPEN' | 'ACKNOWLEDGED' | 'RESOLVED'>('ALL');
  const [isUpdating, setIsUpdating] = useState<string | null>(null);

  const handleStatusChange = async (id: string, status: 'OPEN' | 'ACKNOWLEDGED' | 'RESOLVED') => {
    setIsUpdating(id);
    try {
      await patchIncidentStatus(id, status);
      onRefresh();
    } catch (e) {
      console.error('Failed to update status', e);
    } finally {
      setIsUpdating(null);
    }
  };

  const filtered = incidents.filter(inc => {
    if (filter === 'ALL') return true;
    return inc.status === filter;
  });

  const getTypeIcon = (type: Incident['type']) => {
    switch (type) {
      case 'MEDICAL':
        return <HeartPulse className="w-4 h-4 text-rust" />;
      case 'STAMPEDE':
        return <AlertTriangle className="w-4 h-4 text-ember animate-bounce" />;
      case 'FIRE':
        return <Flame className="w-4 h-4 text-burnt" />;
      case 'MISSING_PERSON':
        return <UserX className="w-4 h-4 text-blueGray" />;
      default:
        return <ShieldAlert className="w-4 h-4 text-charcoal" />;
    }
  };

  const getSeverityBadge = (sev: Incident['severity']) => {
    switch (sev) {
      case 'CRITICAL':
        return 'bg-rust text-white font-bold animate-pulse';
      case 'HIGH':
        return 'bg-rust/10 text-rust border border-rust/40 font-bold';
      case 'MEDIUM':
        return 'bg-apricot text-burnt border border-burnt/40 font-medium';
      case 'LOW':
        return 'bg-stone/15 text-charcoal border border-clay';
    }
  };

  return (
    <div className="space-y-4">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-paper p-3.5 rounded-xl border border-clay shadow-soft">
        <div>
          <h2 className="text-base font-bold text-ink flex items-center gap-2">
            <span>आपत्कालीन नियंत्रण व घटना नोंद • Incident & Emergency Log</span>
            <span className="text-xs bg-rust/10 text-rust px-2 py-0.5 rounded-full font-mono font-bold">
              {incidents.filter(i => i.status !== 'RESOLVED').length} Open
            </span>
          </h2>
          <p className="text-xs text-charcoal">
            Realtime feed of distress calls, medical events, crowd congestions, and immediate dispatch requests.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Status Filter */}
          <div className="flex items-center space-x-1 text-xs">
            {(['ALL', 'OPEN', 'ACKNOWLEDGED', 'RESOLVED'] as const).map(st => (
              <button
                key={st}
                onClick={() => setFilter(st)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-all ${
                  filter === st
                    ? 'bg-ink text-white border-ink'
                    : 'bg-paper text-charcoal border-clay hover:bg-paper'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <button
            onClick={onOpenReport}
            className="bg-ember hover:bg-ember-deep text-white text-xs font-semibold px-3 py-1.5 rounded-md shadow-soft transition-colors flex items-center gap-1 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>नवीन आपत्कालीन नोंद (Report)</span>
          </button>
        </div>
      </div>

      {/* Incidents Table / Cards */}
      <div className="space-y-2.5">
        {filtered.length === 0 ? (
          <div className="bg-paper border border-dashed border-clay rounded-xl p-8 text-center text-charcoal">
            <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
            <p className="font-semibold text-ink">कोणतीही प्रलंबित घटना नाही • No Open Incidents</p>
            <p className="text-xs text-charcoal mt-1">सर्व झोन सुरळीत व नियंत्रणात आहेत • All zones are calm and within safe threshold.</p>
          </div>
        ) : (
          filtered.map(inc => {
            const isResolved = inc.status === 'RESOLVED';
            const isCritical = inc.severity === 'CRITICAL';

            return (
              <div
                key={inc.id}
                className={`bg-paper rounded-xl p-4 border transition-all ${
                  isCritical && !isResolved
                    ? 'border-rust bg-rust/5 shadow-sm'
                    : isResolved
                      ? 'border-clay opacity-75'
                      : 'border-clay hover:border-clay shadow-soft'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  {/* Left Metadata */}
                  <div className="flex items-start space-x-3">
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                      isCritical ? 'bg-rust/10' : 'bg-cream border border-clay'
                    }`}>
                      {getTypeIcon(inc.type)}
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`text-[11px] px-2 py-0.5 rounded-full ${getSeverityBadge(inc.severity)}`}>
                          {inc.severity}
                        </span>
                        <span className="text-xs font-bold font-mono text-ink">
                          {inc.type}
                        </span>
                        <span className="text-xs bg-paper text-charcoal px-2 py-0.5 rounded font-mono border border-clay">
                          {inc.zone?.name || `Zone ${inc.zoneId}`} ({inc.zone?.code})
                        </span>
                        <span className="text-[11px] text-charcoal font-mono">
                          {new Date(inc.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      <p className="text-xs text-ink font-medium mt-1">
                        {inc.description || 'विशिष्ट वर्णन उपलब्ध नाही (No description provided)'}
                      </p>

                      {/* Dispatches attached to this incident */}
                      {inc.dispatches && inc.dispatches.length > 0 && (
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-[11px] text-charcoal font-medium">नियुक्त केलेले दल (Dispatched):</span>
                          {inc.dispatches.map(d => (
                            <span 
                              key={d.id} 
                              className="text-[11px] bg-cream text-ink border border-clay px-2 py-0.5 rounded font-mono flex items-center gap-1 font-bold"
                            >
                              <Ambulance className="w-3 h-3 text-ember" />
                              {d.resource?.label || 'Fleet Unit'} ({d.status})
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Actions */}
                  <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                    {!isResolved && (
                      <button
                        onClick={() => onOpenDispatch(inc)}
                        className="bg-cream hover:bg-clay text-ink border border-clay text-xs font-semibold px-3 py-1.5 rounded-md transition-colors flex items-center gap-1 shadow-soft"
                      >
                        <Ambulance className="w-3.5 h-3.5 text-ember" />
                        <span>संसाधन पाठवा (Dispatch)</span>
                      </button>
                    )}

                    {inc.status === 'OPEN' && (
                      <button
                        disabled={isUpdating === inc.id}
                        onClick={() => handleStatusChange(inc.id, 'ACKNOWLEDGED')}
                        className="bg-paper hover:bg-paper text-ink border border-clay text-xs font-medium px-2.5 py-1.5 rounded-md transition-colors"
                      >
                        Acknowledge
                      </button>
                    )}

                    {inc.status !== 'RESOLVED' ? (
                      <button
                        disabled={isUpdating === inc.id}
                        onClick={() => handleStatusChange(inc.id, 'RESOLVED')}
                        className="bg-sage hover:bg-sage/80 text-white text-xs font-semibold px-2.5 py-1.5 rounded-md transition-colors flex items-center gap-1 shadow-soft"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>निवारण (Resolve)</span>
                      </button>
                    ) : (
                      <span className="text-xs text-sage font-bold bg-sage/10 px-2.5 py-1 rounded border border-sage/30">
                        ✓ निवारण झाले (Resolved)
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
