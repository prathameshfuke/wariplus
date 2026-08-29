'use client';

import React, { useState } from 'react';
import { ZoneState, createIncident } from '../lib/api';
import { 
  AlertTriangle, 
  HeartPulse, 
  Flame, 
  UserX, 
  ShieldAlert, 
  X, 
  Send 
} from 'lucide-react';

interface EmergencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  zones: ZoneState[];
  onSuccess: () => void;
}

export const EmergencyModal: React.FC<EmergencyModalProps> = ({
  isOpen,
  onClose,
  zones,
  onSuccess
}) => {
  const [type, setType] = useState<'MEDICAL' | 'STAMPEDE' | 'FIRE' | 'MISSING_PERSON' | 'ALTERCATION' | 'OTHER'>('MEDICAL');
  const [severity, setSeverity] = useState<'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'>('HIGH');
  const [zoneId, setZoneId] = useState(zones[0]?.zoneId || '');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await createIncident({
        zoneId: zoneId || zones[0].zoneId,
        type,
        severity,
        description: description || `Emergency reported: ${type} at ${zones.find(z => z.zoneId === zoneId)?.name || 'Zone'}`
      });
      onSuccess();
      onClose();
      setDescription('');
    } catch (err) {
      console.error('Failed to create emergency', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const types = [
    { id: 'MEDICAL', label: 'वैद्यकीय आणीबाणी (Medical)', icon: <HeartPulse className="w-4 h-4 text-red-600" /> },
    { id: 'STAMPEDE', label: 'गर्दी चेंगराचेंगरी (Stampede / Crush)', icon: <AlertTriangle className="w-4 h-4 text-primary" /> },
    { id: 'FIRE', label: 'आग / दुर्घटना (Fire / Hazard)', icon: <Flame className="w-4 h-4 text-amber-600" /> },
    { id: 'MISSING_PERSON', label: 'हरवलेला भाविक (Missing Person)', icon: <UserX className="w-4 h-4 text-blue-600" /> },
    { id: 'ALTERCATION', label: 'वाद / तणाव (Altercation)', icon: <ShieldAlert className="w-4 h-4 text-purple-600" /> },
    { id: 'OTHER', label: 'इतर आपत्कालीन घटना (Other)', icon: <AlertTriangle className="w-4 h-4 text-zinc-600" /> },
  ] as const;

  return (
    <div className="fixed inset-0 z-50 bg-ink/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-canvas border-2 border-red-500 rounded-xl p-5 max-w-lg w-full shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-hairline-soft pb-3 mb-4">
          <div className="flex items-center space-x-2 text-red-600">
            <AlertTriangle className="w-5 h-5 animate-bounce" />
            <h3 className="text-base font-bold text-ink">
              तातडीची आपत्कालीन नोंद • Fast Emergency Dispatch Report
            </h3>
          </div>
          <button onClick={onClose} className="text-steel hover:text-ink">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Incident Type Grid */}
          <div>
            <label className="font-bold text-ink block mb-1.5">घटनेचा प्रकार (Incident Type) *</label>
            <div className="grid grid-cols-2 gap-2">
              {types.map(t => (
                <button
                  type="button"
                  key={t.id}
                  onClick={() => setType(t.id)}
                  className={`p-2.5 rounded-lg border text-left flex items-center space-x-2 transition-all ${
                    type === t.id
                      ? 'border-primary bg-cream-light font-bold text-ink ring-2 ring-primary/20'
                      : 'border-hairline bg-surface hover:bg-canvas text-steel'
                  }`}
                >
                  {t.icon}
                  <span className="truncate">{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Severity Select */}
          <div>
            <label className="font-bold text-ink block mb-1.5">तीव्रता पातळी (Severity Level) *</label>
            <div className="grid grid-cols-4 gap-2">
              {(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as const).map(sev => (
                <button
                  type="button"
                  key={sev}
                  onClick={() => setSeverity(sev)}
                  className={`py-2 rounded-md font-bold text-center border transition-all ${
                    severity === sev
                      ? sev === 'CRITICAL'
                        ? 'bg-red-600 text-white border-red-700 shadow-sm'
                        : sev === 'HIGH'
                          ? 'bg-amber-500 text-white border-amber-600 shadow-sm'
                          : 'bg-primary text-white border-primary-deep'
                      : 'bg-surface text-steel border-hairline hover:bg-canvas'
                  }`}
                >
                  {sev}
                </button>
              ))}
            </div>
          </div>

          {/* Zone Selector */}
          <div>
            <label className="font-bold text-ink block mb-1">स्थान / झोन (Location Zone) *</label>
            <select
              value={zoneId}
              onChange={e => setZoneId(e.target.value)}
              className="w-full p-2.5 border border-hairline-strong rounded-md text-xs font-semibold focus:border-primary outline-hidden bg-canvas"
            >
              {zones.map(z => (
                <option key={z.zoneId} value={z.zoneId}>
                  झोन {z.code}: {z.name} (क्षमता: {z.safeCapacity.toLocaleString()})
                </option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="font-bold text-ink block mb-1">तपशील व परिस्थिती (Description & Field Details)</label>
            <textarea
              rows={3}
              placeholder="उदा. गर्दी अचानक वाढली असून महिला व वृद्ध भाविकांना श्वास घेण्यास त्रास होत आहे, तात्काळ २ रुग्णवाहिका पाठवा."
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full p-2.5 border border-hairline-strong rounded-md text-xs focus:border-primary outline-hidden"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-hairline-soft">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-md border border-hairline text-steel hover:bg-surface font-medium"
            >
              रद्द करा (Cancel)
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-red-600 hover:bg-red-700 text-white font-bold px-5 py-2 rounded-md shadow-md flex items-center gap-1.5 transition-colors"
            >
              <Send className="w-4 h-4" />
              <span>{isSubmitting ? 'प्रसारित होत आहे...' : 'तातडीने प्रसारित करा (Broadcast Emergency)'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
