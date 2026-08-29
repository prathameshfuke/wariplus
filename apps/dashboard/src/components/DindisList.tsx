'use client';

import React from 'react';
import { Leader, ZoneState } from '../lib/api';
import { 
  Users, 
  Smartphone, 
  MapPin, 
  CheckCircle2, 
  Radio, 
  Sparkles 
} from 'lucide-react';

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
  const totalWarkaris = dindis.reduce((sum, d) => sum + (d.groupSize || 300), 0);

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div className="bg-canvas border border-hairline rounded-xl p-4 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-hairline-soft pb-3">
          <div>
            <h2 className="text-base font-bold text-ink flex items-center gap-2">
              <Users className="w-4 h-4 text-primary" />
              <span>नोंदणीकृत दिंडी व प्रमुख समन्वय कक्ष • Dindi Groups & Leader Network</span>
            </h2>
            <p className="text-xs text-steel mt-0.5">
              Coordinated telemetry tracking across Sant Tukaram & Sant Dnyaneshwar Maharaj Palkhi dindis.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-surface-cream px-3 py-1 rounded-md border border-beige-deep text-xs">
              <span className="text-steel block text-[10px]">नोंदणीकृत भाविक (Total Pilgrims)</span>
              <span className="font-bold font-mono text-ink text-sm">
                {totalWarkaris > 0 ? totalWarkaris.toLocaleString() : '1,25,000+'}
              </span>
            </div>
            <div className="bg-surface px-3 py-1 rounded-md border border-hairline text-xs">
              <span className="text-steel block text-[10px]">नोंदणीकृत दिंडी (Dindi Units)</span>
              <span className="font-bold font-mono text-ink text-sm">
                {dindis.length > 0 ? dindis.length : '320+'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Dindi Table */}
      <div className="bg-canvas border border-hairline rounded-xl p-4 shadow-xs">
        <h3 className="text-xs font-bold text-ink mb-3 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-sunshine-700" />
          <span>सक्रिय दिंडी माहिती आणि प्रमुख संपर्क • Active Dindi Roster</span>
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface border-y border-hairline text-steel uppercase text-[10px]">
              <tr>
                <th className="py-2 px-3">दिंडी नाव (Dindi Name)</th>
                <th className="py-2 px-3">प्रमुख (Leader)</th>
                <th className="py-2 px-3">संपर्क (Phone)</th>
                <th className="py-2 px-3">भाविक संख्या (Group Size)</th>
                <th className="py-2 px-3">सध्याचे स्थान (Current Zone)</th>
                <th className="py-2 px-3">सिग्नल स्थिती (Mesh Status)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline-soft">
              {leaders.map(l => (
                <tr key={l.id} className="hover:bg-surface/50 transition-colors">
                  <td className="py-2.5 px-3 font-bold text-ink flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-cream text-primary flex items-center justify-center font-bold text-xs border border-beige-deep">
                      दि
                    </span>
                    <span>{l.dindi?.name || 'वारकरी संप्रदाय दिंडी मंडळ'}</span>
                  </td>
                  <td className="py-2.5 px-3 font-medium text-ink">
                    {l.name}
                  </td>
                  <td className="py-2.5 px-3 text-steel font-mono">
                    {l.phone}
                  </td>
                  <td className="py-2.5 px-3 font-mono font-bold text-ink">
                    {l.dindi?.groupSize || 250} वारकरी
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="bg-surface px-2 py-0.5 rounded font-mono text-[11px] border border-hairline">
                      {l.zone?.name || 'Alandi Origin'} ({l.zone?.code || 'A'})
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      l.isOnline ? 'bg-emerald-100 text-emerald-800' : 'bg-zinc-100 text-zinc-700'
                    }`}>
                      {l.isOnline ? 'ONLINE (BLE MESH)' : 'STALE / RECONNECTING'}
                    </span>
                  </td>
                </tr>
              ))}
              {leaders.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-4 text-center text-steel font-sans">
                    दिंडी माहिती लोड होत आहे...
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
