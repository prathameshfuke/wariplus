'use client';

import React from 'react';
import { Leader, ZoneState } from '../lib/api';
import {
  Users,
  Sparkles
} from 'lucide-react';
import { useTranslation } from '@wariplus/i18n';

interface DindisListProps {
  leaders: Leader[];
  zones: ZoneState[];
  dindis: any[];
}

export const DindisList: React.FC<DindisListProps> = ({
  leaders,
  zones,
  dindis
}) => {
  const { t } = useTranslation();
  const totalWarkaris = dindis.reduce((sum, d) => sum + (d.groupSize || 0), 0);

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div className="bg-paper border border-clay rounded-xl p-4 shadow-soft">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-clay pb-3">
          <div>
            <h2 className="text-base font-bold text-ink flex items-center gap-2">
              <Users className="w-4 h-4 text-ember" />
              <span>{t('dindis.sectionTitle')}</span>
            </h2>
            <p className="text-xs text-charcoal mt-0.5">
              {t('dindis.subtitle')}
            </p>
          </div>

          {dindis.length > 0 && (
            <div className="flex items-center gap-3">
              <div className="bg-cream px-3 py-1 rounded-md border border-clay text-xs">
                <span className="text-charcoal block text-[10px]">{t('dindis.totalPilgrims')}</span>
                <span className="font-bold font-mono text-ink text-sm">
                  {totalWarkaris.toLocaleString()}
                </span>
              </div>
              <div className="bg-paper px-3 py-1 rounded-md border border-clay text-xs">
                <span className="text-charcoal block text-[10px]">{t('dindis.dindiUnits')}</span>
                <span className="font-bold font-mono text-ink text-sm">
                  {dindis.length}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Dindi Table */}
      <div className="bg-paper border border-clay rounded-xl p-4 shadow-soft">
        <h3 className="text-xs font-bold text-ink mb-3 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-burnt" />
          <span>{t('dindis.rosterTitle')}</span>
        </h3>

        {leaders.length === 0 ? (
          <div className="py-8 text-center">
            <Users className="w-6 h-6 text-stone mx-auto mb-2" />
            <p className="text-xs font-semibold text-ink">{t('dashboard.noDindisRegistered')}</p>
            <p className="text-[11px] text-stone mt-1">
              {t('dindis.leaderWillAppear')}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-cream border-y border-clay text-charcoal uppercase text-[10px]">
                <tr>
                  <th className="py-2 px-3">{t('dindis.dindiName')}</th>
                  <th className="py-2 px-3">{t('dindis.leader')}</th>
                  <th className="py-2 px-3">{t('dindis.phone')}</th>
                  <th className="py-2 px-3">{t('dindis.groupSize')}</th>
                  <th className="py-2 px-3">{t('dindis.currentZone')}</th>
                  <th className="py-2 px-3">{t('dindis.meshStatus')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-clay">
                {leaders.map(l => (
                  <tr key={l.id} className="hover:bg-cream/50 transition-colors">
                    <td className="py-2.5 px-3 font-bold text-ink flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-cream text-ember flex items-center justify-center font-bold text-xs border border-clay font-mono">
                        {(l.dindi?.name || t('dindis.defaultDindiName')).slice(0, 1)}
                      </span>
                      <span>{l.dindi?.name || t('dindis.defaultDindiName')}</span>
                    </td>
                    <td className="py-2.5 px-3 font-medium text-ink">
                      {l.name}
                    </td>
                    <td className="py-2.5 px-3 text-charcoal font-mono">
                      {l.phone}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-ink">
                      {l.dindi?.groupSize ?? '—'}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="bg-cream px-2 py-0.5 rounded font-mono text-[11px] border border-clay">
                        {l.zone?.name || t('dindis.unassigned')} {l.zone?.code ? `(${l.zone.code})` : ''}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        l.isOnline ? 'bg-sage/10 text-sage' : 'bg-stone/15 text-charcoal'
                      }`}>
                        {l.isOnline ? t('dindis.online') : t('dindis.reconnecting')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
