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
import { useTranslation } from '@wariplus/i18n';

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
  const { t } = useTranslation();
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
    { id: 'MEDICAL', label: t('emergency.medical'), icon: <HeartPulse className="w-4 h-4 text-rust" /> },
    { id: 'STAMPEDE', label: t('emergency.stampede'), icon: <AlertTriangle className="w-4 h-4 text-ember" /> },
    { id: 'FIRE', label: t('emergency.fire'), icon: <Flame className="w-4 h-4 text-burnt" /> },
    { id: 'MISSING_PERSON', label: t('emergency.missingPerson'), icon: <UserX className="w-4 h-4 text-blueGray" /> },
    { id: 'ALTERCATION', label: t('emergency.altercation'), icon: <ShieldAlert className="w-4 h-4 text-blueGray" /> },
    { id: 'OTHER', label: t('emergency.other'), icon: <AlertTriangle className="w-4 h-4 text-blueGray" /> },
  ] as const;

  return (
    <div className="fixed inset-0 z-50 bg-ink/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-paper border-2 border-rust rounded-xl p-5 max-w-lg w-full shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-clay pb-3 mb-4">
          <div className="flex items-center space-x-2 text-rust">
            <AlertTriangle className="w-5 h-5 animate-bounce" />
            <h3 className="text-base font-bold text-ink">
              {t('emergencyModal.title')}
            </h3>
          </div>
          <button onClick={onClose} className="text-charcoal hover:text-ink">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Incident Type Grid */}
          <div>
            <label className="font-bold text-ink block mb-1.5">{t('emergencyModal.incidentType')} *</label>
            <div className="grid grid-cols-2 gap-2">
              {types.map(inc => (
                <button
                  type="button"
                  key={inc.id}
                  onClick={() => setType(inc.id)}
                  className={`p-2.5 rounded-lg border text-left flex items-center space-x-2 transition-all ${
                    type === inc.id
                      ? 'border-ember bg-apricot/30 font-bold text-ink ring-2 ring-ember/20'
                      : 'border-clay bg-cream hover:bg-paper text-charcoal'
                  }`}
                >
                  {inc.icon}
                  <span className="truncate">{inc.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Severity Select */}
          <div>
            <label className="font-bold text-ink block mb-1.5">{t('emergencyModal.severityLevel')} *</label>
            <div className="grid grid-cols-4 gap-2">
              {(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as const).map(sev => (
                <button
                  type="button"
                  key={sev}
                  onClick={() => setSeverity(sev)}
                  className={`py-2 rounded-md font-bold text-center border transition-all ${
                    severity === sev
                      ? sev === 'CRITICAL'
                        ? 'bg-rust text-white border-rust shadow-sm'
                        : sev === 'HIGH'
                          ? 'bg-burnt text-white border-burnt shadow-sm'
                          : 'bg-ember text-white border-burnt'
                      : 'bg-cream text-charcoal border-clay hover:bg-paper'
                  }`}
                >
                  {sev}
                </button>
              ))}
            </div>
          </div>

          {/* Zone Selector */}
          <div>
            <label className="font-bold text-ink block mb-1">{t('emergencyModal.locationZone')} *</label>
            <select
              value={zoneId}
              onChange={e => setZoneId(e.target.value)}
              className="w-full p-2.5 border border-clay rounded-md text-xs font-semibold focus:border-ember outline-hidden bg-paper"
            >
              {zones.map(z => (
                <option key={z.zoneId} value={z.zoneId}>
                  {t('map.zone')} {z.code}: {z.name} ({t('map.safeCapacity')}: {z.safeCapacity.toLocaleString()})
                </option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="font-bold text-ink block mb-1">{t('emergencyModal.description')}</label>
            <textarea
              rows={3}
              placeholder={t('emergencyModal.descriptionPlaceholder')}
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full p-2.5 border border-clay rounded-md text-xs focus:border-ember outline-hidden"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-clay">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-md border border-clay text-charcoal hover:bg-cream font-medium"
            >
              {t('emergencyModal.cancel')}
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-rust hover:bg-rust/80 text-white font-bold px-5 py-2 rounded-md shadow-md flex items-center gap-1.5 transition-colors"
            >
              <Send className="w-4 h-4" />
              <span>{isSubmitting ? t('emergencyModal.sending') : t('emergencyModal.broadcast')}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
