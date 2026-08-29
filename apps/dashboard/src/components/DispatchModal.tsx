'use client';

import React, { useState } from 'react';
import { Resource, ZoneState, Incident, createDispatch } from '../lib/api';
import { 
  Ambulance, 
  Send, 
  X, 
  Clock, 
  MapPin, 
  CheckCircle2 
} from 'lucide-react';

interface DispatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  resources: Resource[];
  zones: ZoneState[];
  selectedIncident?: Incident | null;
  onSuccess: () => void;
}

export const DispatchModal: React.FC<DispatchModalProps> = ({
  isOpen,
  onClose,
  resources,
  zones,
  selectedIncident,
  onSuccess
}) => {
  const availableResources = resources.filter(r => r.status === 'AVAILABLE');
  
  const [resourceId, setResourceId] = useState(availableResources[0]?.id || '');
  const [zoneId, setZoneId] = useState(selectedIncident?.zoneId || zones[0]?.zoneId || '');
  const [etaMinutes, setEtaMinutes] = useState('8');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resourceId || !zoneId) return;

    setIsSubmitting(true);
    try {
      await createDispatch({
        resourceId,
        zoneId,
        incidentId: selectedIncident?.id || undefined,
        etaMinutes: parseInt(etaMinutes, 10) || 5,
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to dispatch resource');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-ink/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-canvas border border-beige-deep rounded-xl p-5 max-w-md w-full shadow-xl">
        <div className="flex items-center justify-between border-b border-hairline-soft pb-3 mb-4">
          <div className="flex items-center space-x-2 text-primary">
            <Ambulance className="w-5 h-5" />
            <h3 className="text-base font-bold text-ink">
              संसाधन नियुक्ती मोहीम • Dispatch Emergency Unit
            </h3>
          </div>
          <button onClick={onClose} className="text-steel hover:text-ink">
            <X className="w-5 h-5" />
          </button>
        </div>

        {selectedIncident && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-2.5 mb-3 text-xs">
            <span className="font-bold text-red-800 block">घटनेसाठी नियुक्ती (Target Incident):</span>
            <span className="text-red-700 font-mono">
              {selectedIncident.type} ({selectedIncident.severity}) • {selectedIncident.zone?.name || selectedIncident.zoneId}
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="font-bold text-ink block mb-1">उपलब्ध साधन निवडा (Select Available Resource) *</label>
            {availableResources.length === 0 ? (
              <p className="text-red-600 font-semibold p-2 bg-red-50 rounded border border-red-200">
                कोणतेही साधन उपलब्ध नाही (No units currently available in pool).
              </p>
            ) : (
              <select
                value={resourceId}
                onChange={e => setResourceId(e.target.value)}
                className="w-full p-2.5 border border-hairline-strong rounded-md text-xs font-semibold focus:border-primary outline-hidden bg-canvas"
              >
                {availableResources.map(r => (
                  <option key={r.id} value={r.id}>
                    {r.label} ({r.type}) — {r.zone?.name || 'Central Pool'}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="font-bold text-ink block mb-1">लक्ष्य झोन (Target Corridor Zone) *</label>
            <select
              value={zoneId}
              onChange={e => setZoneId(e.target.value)}
              className="w-full p-2.5 border border-hairline-strong rounded-md text-xs font-semibold focus:border-primary outline-hidden bg-canvas"
            >
              {zones.map(z => (
                <option key={z.zoneId} value={z.zoneId}>
                  झोन {z.code}: {z.name} (सध्याची घनता: {z.currentDensity} /m²)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="font-bold text-ink block mb-1">अंदाजित पोहोचण्याची वेळ (Estimated ETA in Mins) *</label>
            <input
              type="number"
              min="1"
              max="120"
              value={etaMinutes}
              onChange={e => setEtaMinutes(e.target.value)}
              className="w-full p-2.5 border border-hairline-strong rounded-md text-xs font-mono font-bold focus:border-primary outline-hidden"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-hairline-soft">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-md border border-hairline text-steel hover:bg-surface"
            >
              रद्द करा (Cancel)
            </button>
            <button
              type="submit"
              disabled={isSubmitting || availableResources.length === 0}
              className="bg-primary hover:bg-primary-deep text-white font-bold px-4 py-2 rounded-md shadow-xs flex items-center gap-1.5 transition-colors disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'पाठवत आहे...' : 'तात्काळ रवाना करा (Confirm Dispatch)'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
