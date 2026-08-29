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
        return <HeartPulse className="w-4 h-4 text-red-600" />;
      case 'STAMPEDE':
        return <AlertTriangle className="w-4 h-4 text-primary animate-bounce" />;
      case 'FIRE':
        return <Flame className="w-4 h-4 text-amber-600" />;
      case 'MISSING_PERSON':
        return <UserX className="w-4 h-4 text-blue-600" />;
      default:
        return <ShieldAlert className="w-4 h-4 text-steel" />;
    }
  };

  const getSeverityBadge = (sev: Incident['severity']) => {
    switch (sev) {
      case 'CRITICAL':
        return 'bg-red-600 text-white font-bold animate-pulse';
      case 'HIGH':
        return 'bg-red-100 text-red-800 border border-red-300 font-bold';
      case 'MEDIUM':
        return 'bg-amber-100 text-amber-800 border border-amber-300 font-medium';
      case 'LOW':
        return 'bg-zinc-100 text-zinc-800 border border-zinc-200';
    }
  };

  return (
    <div className="space-y-4">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-canvas p-3.5 rounded-xl border border-hairline shadow-xs">
        <div>
          <h2 className="text-base font-bold text-ink flex items-center gap-2">
            <span>आपत्कालीन नियंत्रण व घटना नोंद • Incident & Emergency Log</span>
            <span className="text-xs bg-red-100 text-red-800 px-2 py-0.5 rounded-full font-mono font-bold">
              {incidents.filter(i => i.status !== 'RESOLVED').length} Open
            </span>
          </h2>
          <p className="text-xs text-steel">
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
                    : 'bg-surface text-steel border-hairline hover:bg-canvas'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <button
            onClick={onOpenReport}
            className="bg-primary hover:bg-primary-deep text-white text-xs font-semibold px-3 py-1.5 rounded-md shadow-xs transition-colors flex items-center gap-1 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>नवीन आपत्कालीन नोंद (Report)</span>
          </button>
        </div>
      </div>

      {/* Incidents Table / Cards */}
      <div className="space-y-2.5">
        {filtered.length === 0 ? (
          <div className="bg-canvas border border-dashed border-hairline-strong rounded-xl p-8 text-center text-steel">
            <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
            <p className="font-semibold text-ink">कोणतीही प्रलंबित घटना नाही • No Open Incidents</p>
            <p className="text-xs text-steel mt-1">सर्व झोन सुरळीत व नियंत्रणात आहेत • All zones are calm and within safe threshold.</p>
          </div>
        ) : (
          filtered.map(inc => {
            const isResolved = inc.status === 'RESOLVED';
            const isCritical = inc.severity === 'CRITICAL';

            return (
              <div
                key={inc.id}
                className={`bg-canvas rounded-xl p-4 border transition-all ${
                  isCritical && !isResolved
                    ? 'border-red-400 bg-red-50/20 shadow-sm'
                    : isResolved
                      ? 'border-hairline-soft opacity-75'
                      : 'border-hairline hover:border-beige-deep shadow-xs'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  {/* Left Metadata */}
                  <div className="flex items-start space-x-3">
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                      isCritical ? 'bg-red-100' : 'bg-surface-cream border border-beige-deep'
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
                        <span className="text-xs bg-surface text-steel px-2 py-0.5 rounded font-mono border border-hairline">
                          {inc.zone?.name || `Zone ${inc.zoneId}`} ({inc.zone?.code})
                        </span>
                        <span className="text-[11px] text-steel font-mono">
                          {new Date(inc.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      <p className="text-xs text-ink font-medium mt-1">
                        {inc.description || 'विशिष्ट वर्णन उपलब्ध नाही (No description provided)'}
                      </p>

                      {/* Dispatches attached to this incident */}
                      {inc.dispatches && inc.dispatches.length > 0 && (
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-[11px] text-steel font-medium">नियुक्त केलेले दल (Dispatched):</span>
                          {inc.dispatches.map(d => (
                            <span 
                              key={d.id} 
                              className="text-[11px] bg-cream text-ink border border-beige-deep px-2 py-0.5 rounded font-mono flex items-center gap-1 font-bold"
                            >
                              <Ambulance className="w-3 h-3 text-primary" />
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
                        className="bg-cream hover:bg-cream-deeper text-ink border border-beige-deep text-xs font-semibold px-3 py-1.5 rounded-md transition-colors flex items-center gap-1 shadow-xs"
                      >
                        <Ambulance className="w-3.5 h-3.5 text-primary" />
                        <span>संसाधन पाठवा (Dispatch)</span>
                      </button>
                    )}

                    {inc.status === 'OPEN' && (
                      <button
                        disabled={isUpdating === inc.id}
                        onClick={() => handleStatusChange(inc.id, 'ACKNOWLEDGED')}
                        className="bg-surface hover:bg-canvas text-ink border border-hairline-strong text-xs font-medium px-2.5 py-1.5 rounded-md transition-colors"
                      >
                        Acknowledge
                      </button>
                    )}

                    {inc.status !== 'RESOLVED' ? (
                      <button
                        disabled={isUpdating === inc.id}
                        onClick={() => handleStatusChange(inc.id, 'RESOLVED')}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-2.5 py-1.5 rounded-md transition-colors flex items-center gap-1 shadow-xs"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>निवारण (Resolve)</span>
                      </button>
                    ) : (
                      <span className="text-xs text-emerald-700 font-bold bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200">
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
