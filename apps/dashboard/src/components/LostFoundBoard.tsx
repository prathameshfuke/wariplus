'use client';

import React, { useState } from 'react';
import { LostFoundCase, createLostFoundCase, patchLostFoundStatus, ZoneState } from '../lib/api';
import { 
  Search, 
  UserCheck, 
  UserX, 
  Radio, 
  Plus, 
  MapPin, 
  CheckCircle2, 
  Tag 
} from 'lucide-react';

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
  const foundCases = cases.filter(c => c.status !== 'OPEN');

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-canvas p-3.5 rounded-xl border border-hairline shadow-xs">
        <div>
          <h2 className="text-base font-bold text-ink flex items-center gap-2">
            <Search className="w-4 h-4 text-primary" />
            <span>हरवलेले व सापडलेले भाविक कक्ष • Lost & Found Pilgrim Center</span>
            <span className="text-xs bg-primary/10 text-primary font-bold px-2 py-0.5 rounded-full font-mono">
              {openCases.length} Active Cases
            </span>
          </h2>
          <p className="text-xs text-steel">
            Pilgrim tracing assistance combining ground volunteer reports and BLE smart wristband tag scanning.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="bg-primary hover:bg-primary-deep text-white text-xs font-semibold px-3.5 py-2 rounded-md shadow-xs transition-colors flex items-center gap-1.5 whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>नवीन हरवलेल्या व्यक्तीची नोंद (Report Case)</span>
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
              className={`rounded-xl p-4 border transition-all ${
                isFound
                  ? 'bg-emerald-50/40 border-emerald-300'
                  : isClosed
                    ? 'bg-zinc-50 border-hairline opacity-75'
                    : 'bg-canvas border-hairline hover:border-beige-deep shadow-xs'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-ink flex items-center gap-2">
                    <span>{c.name || 'नाव नोंदवले नाही (Name Unknown)'}</span>
                    {c.age && <span className="text-xs text-steel font-normal">({c.age} वर्षे)</span>}
                  </h4>
                  <div className="text-[11px] text-steel flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3 text-steel" />
                    <span>{c.zone?.name || (c.zoneId ? `Zone ${c.zoneId}` : 'Unknown Location')}</span>
                  </div>
                </div>

                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  isFound
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : isClosed
                      ? 'bg-zinc-200 text-zinc-700'
                      : 'bg-amber-100 text-amber-900 border border-amber-300'
                }`}>
                  {c.status}
                </span>
              </div>

              <p className="text-xs text-ink mt-2.5 bg-surface p-2.5 rounded-md border border-hairline-soft">
                {c.description}
              </p>

              {c.bleTag && (
                <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-primary font-mono bg-cream px-2 py-1 rounded border border-beige-deep">
                  <Tag className="w-3 h-3" />
                  <span>BLE Wristband ID: <strong>{c.bleTag}</strong></span>
                </div>
              )}

              <div className="mt-3 pt-2.5 border-t border-hairline-soft flex items-center justify-between">
                <span className="text-[10px] text-steel font-mono">
                  {new Date(c.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </span>

                <div className="flex items-center gap-1.5">
                  {c.status === 'OPEN' && (
                    <button
                      onClick={() => handleStatusChange(c.id, 'FOUND')}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold px-2.5 py-1 rounded transition-colors flex items-center gap-1"
                    >
                      <UserCheck className="w-3 h-3" />
                      <span>सापडले (Found)</span>
                    </button>
                  )}
                  {c.status === 'FOUND' && (
                    <button
                      onClick={() => handleStatusChange(c.id, 'CLOSED')}
                      className="bg-zinc-700 hover:bg-zinc-800 text-white text-[11px] font-medium px-2 py-1 rounded"
                    >
                      Close Case
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {cases.length === 0 && (
          <div className="col-span-full py-8 text-center text-steel bg-canvas rounded-xl border border-dashed border-hairline">
            <CheckCircle2 className="w-6 h-6 text-emerald-500 mx-auto mb-1" />
            <p className="text-sm font-medium text-ink">कोणतीही हरवल्याची नोंद नाही • No Missing Persons Reported</p>
          </div>
        )}
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-canvas border border-beige-deep rounded-xl p-5 max-w-md w-full shadow-xl">
            <h3 className="text-base font-bold text-ink mb-1">
              हरवलेल्या व्यक्तीची नोंद • Report Missing Person
            </h3>
            <p className="text-xs text-steel mb-4">
              Enter physical description and optional BLE wristband identifier for automated mesh proximity alerts.
            </p>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-ink block mb-1">व्यक्तीचे नाव (Pilgrim Name)</label>
                <input
                  type="text"
                  placeholder="उदा. तुकाराम कदम (Tukaram Kadam)"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full p-2 border border-hairline-strong rounded-md text-xs focus:border-primary outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-ink block mb-1">वय (Age)</label>
                  <input
                    type="number"
                    placeholder="उदा. 68"
                    value={age}
                    onChange={e => setAge(e.target.value)}
                    className="w-full p-2 border border-hairline-strong rounded-md text-xs focus:border-primary outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-semibold text-ink block mb-1">झोन (Last Seen Zone)</label>
                  <select
                    value={zoneId}
                    onChange={e => setZoneId(e.target.value)}
                    className="w-full p-2 border border-hairline-strong rounded-md text-xs focus:border-primary outline-hidden bg-canvas"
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
                <label className="font-semibold text-ink block mb-1">शारीरिक वर्णन व कपडे (Description & Clothing) *</label>
                <textarea
                  required
                  rows={3}
                  placeholder="उदा. पांढरा कुर्ता, भगवी टोपी, खांद्यावर टाळ, वृद्ध गृहस्थ"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  className="w-full p-2 border border-hairline-strong rounded-md text-xs focus:border-primary outline-hidden"
                />
              </div>

              <div>
                <label className="font-semibold text-ink block mb-1">BLE रिस्टबँड टॅग (Wristband Tag ID - Optional)</label>
                <input
                  type="text"
                  placeholder="उदा. WARI-TAG-9921"
                  value={bleTag}
                  onChange={e => setBleTag(e.target.value)}
                  className="w-full p-2 border border-hairline-strong rounded-md text-xs font-mono focus:border-primary outline-hidden"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-hairline-soft">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 rounded-md border border-hairline text-steel hover:bg-surface"
                >
                  रद्द करा (Cancel)
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-primary hover:bg-primary-deep text-white font-semibold px-4 py-1.5 rounded-md shadow-xs"
                >
                  {isSubmitting ? 'नोंद होत आहे...' : 'नोंद करा (Submit Report)'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
