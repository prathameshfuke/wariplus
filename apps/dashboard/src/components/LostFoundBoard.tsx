'use client';

import React, { useState } from 'react';
import { LostFoundCase, createLostFoundCase, patchLostFoundStatus, ZoneState } from '../lib/api';
import {
  Search,
  UserCheck,
  MapPin,
  CheckCircle2,
  Tag,
  Plus
} from 'lucide-react';
import { useTranslation } from '@wariplus/i18n';

interface LostFoundBoardProps {
  cases: LostFoundCase[];
  zones: ZoneState[];
  onRefresh: () => void;
}

export const LostFoundBoard: React.FC<LostFoundBoardProps> = ({
  cases,
  zones,
  onRefresh
}) => {
  const { t } = useTranslation();
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [description, setDescription] = useState('');
  const [zoneId, setZoneId] = useState(zones[0]?.zoneId || '');
  const [bleTag, setBleTag] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description) return;

    setIsSubmitting(true);
    try {
      await createLostFoundCase({
        name: name || undefined,
        age: age ? parseInt(age, 10) : undefined,
        description,
        zoneId: zoneId || undefined,
        bleTag: bleTag || undefined,
      });
      setShowAddModal(false);
      setName('');
      setAge('');
      setDescription('');
      setBleTag('');
      onRefresh();
    } catch (err) {
      console.error('Failed to create lost found case', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusChange = async (id: string, status: 'OPEN' | 'FOUND' | 'CLOSED') => {
    try {
      await patchLostFoundStatus(id, status);
      onRefresh();
    } catch (err) {
      console.error('Failed to update case', err);
    }
  };

  const openCases = cases.filter(c => c.status === 'OPEN');

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-paper p-3.5 rounded-xl border border-clay shadow-soft">
        <div>
          <h2 className="text-base font-bold text-ink flex items-center gap-2">
            <Search className="w-4 h-4 text-ember" />
            <span>{t('lostFound.sectionTitle')}</span>
            <span className="text-xs bg-ember/10 text-ember font-bold px-2 py-0.5 rounded-full font-mono">
              {openCases.length} {t('lostFound.activeCases')}
            </span>
          </h2>
          <p className="text-xs text-charcoal">
            {t('lostFound.subtitle')}
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="bg-ember hover:bg-burnt text-white text-xs font-semibold px-3.5 py-2 rounded-md shadow-soft transition-colors flex items-center gap-1.5 whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{t('lostFound.reportCase')}</span>
        </button>
      </div>

      {/* Case Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {cases.map(c => {
          const isFound = c.status === 'FOUND';
          const isClosed = c.status === 'CLOSED';

          return (
            <div
              key={c.id}
              className={`animate-card-enter rounded-xl p-4 border transition-all ${
                isFound
                  ? 'bg-sage/10 border-sage/40'
                  : isClosed
                    ? 'bg-cream border-clay opacity-75'
                    : 'bg-paper border-clay hover:border-stone shadow-soft'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-ink flex items-center gap-2">
                    <span>{c.name || t('lostFound.nameUnknown')}</span>
                    {c.age && <span className="text-xs text-charcoal font-normal">({c.age} {t('lostFound.years')})</span>}
                  </h4>
                  <div className="text-[11px] text-charcoal flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3 text-stone" />
                    <span>{c.zone?.name || (c.zoneId ? `Zone ${c.zoneId}` : t('lostFound.unknownLocation'))}</span>
                  </div>
                </div>

                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  isFound
                    ? 'bg-sage/15 text-sage border border-sage/40'
                    : isClosed
                      ? 'bg-stone/15 text-charcoal'
                      : 'bg-apricot text-burnt border border-burnt/30'
                }`}>
                  {c.status}
                </span>
              </div>

              <p className="text-xs text-ink mt-2.5 bg-cream p-2.5 rounded-md border border-clay">
                {c.description}
              </p>

              {c.bleTag && (
                <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-ember font-mono bg-cream px-2 py-1 rounded border border-clay">
                  <Tag className="w-3 h-3" />
                  <span>{t('lostFound.wristbandId')}: <strong>{c.bleTag}</strong></span>
                </div>
              )}

              <div className="mt-3 pt-2.5 border-t border-clay flex items-center justify-between">
                <span className="text-[10px] text-stone font-mono">
                  {new Date(c.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </span>

                <div className="flex items-center gap-1.5">
                  {c.status === 'OPEN' && (
                    <button
                      onClick={() => handleStatusChange(c.id, 'FOUND')}
                      className="bg-sage hover:bg-sage/80 text-white text-[11px] font-semibold px-2.5 py-1 rounded transition-colors flex items-center gap-1"
                    >
                      <UserCheck className="w-3 h-3" />
                      <span>{t('lostFound.found')}</span>
                    </button>
                  )}
                  {c.status === 'FOUND' && (
                    <button
                      onClick={() => handleStatusChange(c.id, 'CLOSED')}
                      className="bg-ink hover:bg-charcoal text-white text-[11px] font-medium px-2 py-1 rounded"
                    >
                      {t('lostFound.closeCase')}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {cases.length === 0 && (
          <div className="col-span-full py-8 text-center text-charcoal bg-paper rounded-xl border border-dashed border-clay">
            <CheckCircle2 className="w-6 h-6 text-sage mx-auto mb-1" />
            <p className="text-sm font-medium text-ink">{t('lostFound.noCasesTitle')}</p>
          </div>
        )}
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-paper border border-clay rounded-xl p-5 max-w-md w-full shadow-soft">
            <h3 className="text-base font-bold text-ink mb-1">
              {t('lostFound.modalTitle')}
            </h3>
            <p className="text-xs text-charcoal mb-4">
              {t('lostFound.modalSubtitle')}
            </p>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-ink block mb-1">{t('lostFound.pilgrimName')}</label>
                <input
                  type="text"
                  placeholder={t('lostFound.pilgrimNamePlaceholder')}
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full p-2 border border-clay rounded-md text-xs focus:border-ember outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-ink block mb-1">{t('lostFound.age')}</label>
                  <input
                    type="number"
                    placeholder={t('lostFound.agePlaceholder')}
                    value={age}
                    onChange={e => setAge(e.target.value)}
                    className="w-full p-2 border border-clay rounded-md text-xs focus:border-ember outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-semibold text-ink block mb-1">{t('lostFound.lastSeenZone')}</label>
                  <select
                    value={zoneId}
                    onChange={e => setZoneId(e.target.value)}
                    className="w-full p-2 border border-clay rounded-md text-xs focus:border-ember outline-hidden bg-paper"
                  >
                    {zones.map(z => (
                      <option key={z.zoneId} value={z.zoneId}>
                        {z.code}: {z.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-ink block mb-1">{t('lostFound.descLabel')} *</label>
                <textarea
                  required
                  rows={3}
                  placeholder={t('lostFound.descPlaceholder')}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  className="w-full p-2 border border-clay rounded-md text-xs focus:border-ember outline-hidden"
                />
              </div>

              <div>
                <label className="font-semibold text-ink block mb-1">{t('lostFound.wristbandTag')}</label>
                <input
                  type="text"
                  placeholder={t('lostFound.wristbandPlaceholder')}
                  value={bleTag}
                  onChange={e => setBleTag(e.target.value)}
                  className="w-full p-2 border border-clay rounded-md text-xs font-mono focus:border-ember outline-hidden"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-clay">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 rounded-md border border-clay text-charcoal hover:bg-cream"
                >
                  {t('lostFound.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-ember hover:bg-burnt text-white font-semibold px-4 py-1.5 rounded-md shadow-soft"
                >
                  {isSubmitting ? t('lostFound.submitting') : t('lostFound.submitReport')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
