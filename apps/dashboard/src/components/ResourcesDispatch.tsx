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
import { useTranslation } from '@wariplus/i18n';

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
  const { t } = useTranslation();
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
        return <Ambulance className="w-4 h-4 text-rust" />;
      case 'FOOD_TRUCK':
        return <Truck className="w-4 h-4 text-burnt" />;
      case 'VOLUNTEER_TEAM':
        return <Users className="w-4 h-4 text-ember" />;
      case 'WATER':
        return <Droplet className="w-4 h-4 text-blueGray" />;
      case 'BED':
        return <Bed className="w-4 h-4 text-sage" />;
    }
  };

  const availableCount = resources.filter(r => r.status === 'AVAILABLE').length;
  const dispatchedCount = resources.filter(r => r.status === 'DISPATCHED').length;

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-paper p-3.5 rounded-xl border border-clay shadow-soft">
        <div>
          <h2 className="text-base font-bold text-ink flex items-center gap-2">
            <span>{t('resources.sectionTitle')}</span>
            <span className="text-xs bg-sage/10 text-sage px-2 py-0.5 rounded-full font-mono font-bold">
              {availableCount} {t('resources.available')}
            </span>
          </h2>
          <p className="text-xs text-charcoal">
            {t('resources.subtitle')}
          </p>
        </div>

        <button
          onClick={onOpenDispatch}
          className="bg-ember hover:bg-burnt text-white text-xs font-semibold px-3.5 py-2 rounded-md shadow-soft transition-colors flex items-center gap-1.5 whitespace-nowrap self-start sm:self-auto"
        >
          <Send className="w-3.5 h-3.5" />
          <span>{t('resources.newDispatch')}</span>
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
                  ? 'bg-paper border-clay hover:border-sage/50'
                  : 'bg-apricot/40 border-burnt/30'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="w-8 h-8 rounded-lg bg-cream border border-clay flex items-center justify-center">
                  {getResourceIcon(res.type)}
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  isAvail ? 'bg-sage/10 text-sage' : 'bg-apricot text-burnt'
                }`}>
                  {res.status}
                </span>
              </div>

              <div className="mt-2.5">
                <h4 className="text-xs font-bold text-ink truncate">{res.label}</h4>
                <div className="text-[10px] text-charcoal font-mono mt-0.5">
                  {res.zone?.name || (res.zoneId ? `Zone ${res.zoneId}` : 'Main Base')}
                </div>
              </div>

              {res.capacity && (
                <div className="mt-2 text-[10px] text-charcoal border-t border-clay pt-1.5 font-mono">
                  {t('resources.capacity')}: {res.capacity} {t('resources.units')}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Dispatches Table */}
      <div className="bg-paper border border-clay rounded-xl p-4 shadow-soft">
        <div className="flex items-center justify-between border-b border-clay pb-2 mb-3">
          <h3 className="text-xs font-bold text-ink flex items-center gap-2">
            <Clock className="w-4 h-4 text-ember" />
            <span>{t('resources.deploymentsTitle')}</span>
          </h3>
          <span className="text-xs text-charcoal font-mono font-medium">
            {dispatches.length} {t('resources.deployments')}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-paper border-y border-clay text-charcoal uppercase text-[10px]">
              <tr>
                <th className="py-2 px-3">{t('resources.resource')}</th>
                <th className="py-2 px-3">{t('resources.targetZone')}</th>
                <th className="py-2 px-3">{t('resources.eta')}</th>
                <th className="py-2 px-3">{t('resources.status')}</th>
                <th className="py-2 px-3">{t('resources.dispatchedAt')}</th>
                <th className="py-2 px-3 text-right">{t('resources.action')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-clay">
              {dispatches.map(d => (
                <tr key={d.id} className="hover:bg-paper/50 transition-colors">
                  <td className="py-2.5 px-3 font-bold text-ink flex items-center gap-2">
                    <Ambulance className="w-3.5 h-3.5 text-ember" />
                    <span>{d.resource?.label || 'Fleet Unit'}</span>
                    <span className="text-[10px] text-charcoal font-normal">({d.resource?.type})</span>
                  </td>
                  <td className="py-2.5 px-3 text-ink font-medium">
                    {d.zone?.name || `Zone ${d.zoneId}`} ({d.zone?.code})
                  </td>
                  <td className="py-2.5 px-3 font-mono font-bold text-ember">
                    {d.etaMinutes ? `${d.etaMinutes} mins` : t('resources.immediate')}
                  </td>
                  <td className="py-2.5 px-3">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      d.status === 'ARRIVED'
                        ? 'bg-sage/10 text-sage'
                        : d.status === 'EN_ROUTE'
                          ? 'bg-blueGray/10 text-blueGray'
                          : d.status === 'COMPLETED'
                            ? 'bg-stone/15 text-charcoal'
                            : 'bg-apricot text-burnt'
                    }`}>
                      {d.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-charcoal text-[11px] font-mono">
                    {new Date(d.assignedAt).toLocaleTimeString('en-IN')}
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    {d.status === 'PENDING' && (
                      <button
                        onClick={() => handleUpdateDispatch(d.id, 'EN_ROUTE')}
                        disabled={updatingId === d.id}
                        className="bg-blueGray hover:bg-blueGray/80 text-white text-[11px] font-semibold px-2 py-1 rounded"
                      >
                        {t('resources.enRoute')}
                      </button>
                    )}
                    {d.status === 'EN_ROUTE' && (
                      <button
                        onClick={() => handleUpdateDispatch(d.id, 'ARRIVED')}
                        disabled={updatingId === d.id}
                        className="bg-sage hover:bg-sage/80 text-white text-[11px] font-semibold px-2 py-1 rounded"
                      >
                        {t('resources.markArrived')}
                      </button>
                    )}
                    {d.status === 'ARRIVED' && (
                      <button
                        onClick={() => handleUpdateDispatch(d.id, 'COMPLETED')}
                        disabled={updatingId === d.id}
                        className="bg-ink hover:bg-charcoal text-white text-[11px] font-semibold px-2 py-1 rounded"
                      >
                        {t('resources.complete')}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {dispatches.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-4 text-center text-charcoal font-sans">
                    {t('resources.noActiveDispatches')}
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
