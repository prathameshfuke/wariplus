'use client';

import React, { useState } from 'react';
import { Resource, Dispatch, patchDispatchStatus } from '../lib/api';
import { 
  Ambulance, 
  Truck, 
  Users, 
  Droplet, 
  Bed, 
  CheckCircle, 
  Clock, 
  MapPin, 
  Send, 
  Plus 
} from 'lucide-react';

interface ResourcesDispatchProps {
  resources: Resource[];
  dispatches: Dispatch[];
  onOpenDispatch: () => void;
  onRefresh: () => void;
}

export const ResourcesDispatch: React.FC<ResourcesDispatchProps> = ({
  resources,
  dispatches,
  onOpenDispatch,
  onRefresh
}) => {
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleUpdateDispatch = async (id: string, status: string) => {
    setUpdatingId(id);
    try {
      await patchDispatchStatus(id, status);
      onRefresh();
    } catch (e) {
      console.error('Failed to update dispatch', e);
    } finally {
      setUpdatingId(null);
    }
  };

  const getResourceIcon = (type: Resource['type']) => {
    switch (type) {
      case 'AMBULANCE':
        return <Ambulance className="w-4 h-4 text-red-600" />;
      case 'FOOD_TRUCK':
        return <Truck className="w-4 h-4 text-amber-600" />;
      case 'VOLUNTEER_TEAM':
        return <Users className="w-4 h-4 text-primary" />;
      case 'WATER':
        return <Droplet className="w-4 h-4 text-blue-600" />;
      case 'BED':
        return <Bed className="w-4 h-4 text-emerald-600" />;
    }
  };

  const availableCount = resources.filter(r => r.status === 'AVAILABLE').length;
  const dispatchedCount = resources.filter(r => r.status === 'DISPATCHED').length;

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-canvas p-3.5 rounded-xl border border-hairline shadow-xs">
        <div>
          <h2 className="text-base font-bold text-ink flex items-center gap-2">
            <span>आपत्कालीन संसाधने व वाहन ताफा • Emergency Resources & Fleet</span>
            <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-mono font-bold">
              {availableCount} Available
            </span>
          </h2>
          <p className="text-xs text-steel">
            Control fleet of ambulances, water tankers, emergency medical teams, and volunteer squads along the 250km route.
          </p>
        </div>

        <button
          onClick={onOpenDispatch}
          className="bg-primary hover:bg-primary-deep text-white text-xs font-semibold px-3.5 py-2 rounded-md shadow-xs transition-colors flex items-center gap-1.5 whitespace-nowrap self-start sm:self-auto"
        >
          <Send className="w-3.5 h-3.5" />
          <span>नवीन नियुक्ती करा (New Dispatch)</span>
        </button>
      </div>

      {/* Resource Cards Fleet Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {resources.map(res => {
          const isAvail = res.status === 'AVAILABLE';
          return (
            <div
              key={res.id}
              className={`rounded-xl p-3 border transition-all ${
                isAvail
                  ? 'bg-canvas border-hairline hover:border-emerald-300'
                  : 'bg-amber-50/50 border-amber-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="w-8 h-8 rounded-lg bg-surface-cream border border-beige-deep flex items-center justify-center">
                  {getResourceIcon(res.type)}
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  isAvail ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                }`}>
                  {res.status}
                </span>
              </div>

              <div className="mt-2.5">
                <h4 className="text-xs font-bold text-ink truncate">{res.label}</h4>
                <div className="text-[10px] text-steel font-mono mt-0.5">
                  {res.zone?.name || (res.zoneId ? `Zone ${res.zoneId}` : 'Main Base')}
                </div>
              </div>

              {res.capacity && (
                <div className="mt-2 text-[10px] text-steel border-t border-hairline-soft pt-1.5 font-mono">
                  क्षमता: {res.capacity} युनिट
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Dispatches Table */}
      <div className="bg-canvas border border-hairline rounded-xl p-4 shadow-xs">
        <div className="flex items-center justify-between border-b border-hairline-soft pb-2 mb-3">
          <h3 className="text-xs font-bold text-ink flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary" />
            <span>सक्रिय आणि मागील मोहिमा • Active & Recent Deployments</span>
          </h3>
          <span className="text-xs text-steel font-mono font-medium">
            {dispatches.length} Deployments
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface border-y border-hairline text-steel uppercase text-[10px]">
              <tr>
                <th className="py-2 px-3">वाहन / साधन (Resource)</th>
                <th className="py-2 px-3">लक्ष्य झोन (Target Zone)</th>
                <th className="py-2 px-3">अंदाजित वेळ (ETA)</th>
                <th className="py-2 px-3">स्थिती (Status)</th>
                <th className="py-2 px-3">वेळ (Dispatched At)</th>
                <th className="py-2 px-3 text-right">कृती (Action)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline-soft">
              {dispatches.map(d => (
                <tr key={d.id} className="hover:bg-surface/50 transition-colors">
                  <td className="py-2.5 px-3 font-bold text-ink flex items-center gap-2">
                    <Ambulance className="w-3.5 h-3.5 text-primary" />
                    <span>{d.resource?.label || 'Fleet Unit'}</span>
                    <span className="text-[10px] text-steel font-normal">({d.resource?.type})</span>
                  </td>
                  <td className="py-2.5 px-3 text-ink font-medium">
                    {d.zone?.name || `Zone ${d.zoneId}`} ({d.zone?.code})
                  </td>
                  <td className="py-2.5 px-3 font-mono font-bold text-primary">
                    {d.etaMinutes ? `${d.etaMinutes} mins` : 'Immediate'}
                  </td>
                  <td className="py-2.5 px-3">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      d.status === 'ARRIVED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : d.status === 'EN_ROUTE'
                          ? 'bg-blue-100 text-blue-800'
                          : d.status === 'COMPLETED'
                            ? 'bg-zinc-100 text-zinc-700'
                            : 'bg-amber-100 text-amber-800'
                    }`}>
                      {d.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-steel text-[11px] font-mono">
                    {new Date(d.assignedAt).toLocaleTimeString('en-IN')}
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    {d.status === 'PENDING' && (
                      <button
                        onClick={() => handleUpdateDispatch(d.id, 'EN_ROUTE')}
                        disabled={updatingId === d.id}
                        className="bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-semibold px-2 py-1 rounded"
                      >
                        En Route
                      </button>
                    )}
                    {d.status === 'EN_ROUTE' && (
                      <button
                        onClick={() => handleUpdateDispatch(d.id, 'ARRIVED')}
                        disabled={updatingId === d.id}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold px-2 py-1 rounded"
                      >
                        Mark Arrived
                      </button>
                    )}
                    {d.status === 'ARRIVED' && (
                      <button
                        onClick={() => handleUpdateDispatch(d.id, 'COMPLETED')}
                        disabled={updatingId === d.id}
                        className="bg-zinc-700 hover:bg-zinc-800 text-white text-[11px] font-semibold px-2 py-1 rounded"
                      >
                        Complete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {dispatches.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-4 text-center text-steel font-sans">
                    कोणतीही सक्रिय मोहीम नाही (No active dispatches).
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
