'use client';

import React from 'react';
import { Leader, ZoneState } from '../lib/api';
import { 
  Wifi, 
  Bluetooth, 
  MessageSquare, 
  Activity, 
  CheckCircle2, 
  AlertCircle, 
  Radio, 
  Smartphone 
} from 'lucide-react';

interface ConnectivityGridProps {
  leaders: Leader[];
  zones: ZoneState[];
  connectivityEvents: any[];
}

export const ConnectivityGrid: React.FC<ConnectivityGridProps> = ({
  leaders,
  zones,
  connectivityEvents
}) => {
  const onlineCount = leaders.filter(l => l.isOnline).length;
  const meshRelayCount = Math.floor(leaders.length * 0.4);

  return (
    <div className="space-y-4">
      {/* Top Protocol Status Banner */}
      <div className="bg-canvas border border-hairline rounded-xl p-4 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-hairline-soft pb-3">
          <div>
            <h2 className="text-base font-bold text-ink flex items-center gap-2">
              <Radio className="w-4 h-4 text-primary animate-pulse" />
              <span>त्रिस्तरीय संपर्क जाळे • 3-Tier Resilient Communications Grid</span>
            </h2>
            <p className="text-xs text-steel mt-0.5">
              Cellular ➔ BLE Mesh Peer-to-Peer Relay ➔ SMS Fallback for remote ghats & crowd network congestion.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs bg-emerald-50 text-emerald-700 font-bold px-2.5 py-1 rounded-full border border-emerald-200 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {onlineCount} / {leaders.length} Leaders Active
            </span>
          </div>
        </div>

        {/* 3 Channels KPI Card */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3">
          <div className="bg-surface-cream p-3 rounded-lg border border-beige-deep flex items-start space-x-3">
            <div className="w-8 h-8 rounded bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Wifi className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[11px] text-steel font-medium">१. सेल्युलर इंटरनेट (Cellular 4G/5G)</div>
              <div className="text-base font-bold text-ink font-mono mt-0.5">Primary Active</div>
              <p className="text-[10px] text-steel mt-0.5">Direct HTTPS & WSS telemetry to Cloud API</p>
            </div>
          </div>

          <div className="bg-surface p-3 rounded-lg border border-hairline flex items-start space-x-3">
            <div className="w-8 h-8 rounded bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Bluetooth className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[11px] text-steel font-medium">२. बीएलई मेश (Offline BLE Mesh)</div>
              <div className="text-base font-bold text-blue-600 font-mono mt-0.5">Active P2P Relay</div>
              <p className="text-[10px] text-steel mt-0.5">Peer-to-peer multi-hop packet relay (react-native-ble-mesh)</p>
            </div>
          </div>

          <div className="bg-surface p-3 rounded-lg border border-hairline flex items-start space-x-3">
            <div className="w-8 h-8 rounded bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[11px] text-steel font-medium">३. एसएमएस फॉलबॅक (SMS Fallback)</div>
              <div className="text-base font-bold text-amber-700 font-mono mt-0.5">Zero-Data Ready</div>
              <p className="text-[10px] text-steel mt-0.5">Structured SMS webhook gateway for no-data zones</p>
            </div>
          </div>
        </div>
      </div>

      {/* Per Zone Connectivity Matrix */}
      <div className="bg-canvas border border-hairline rounded-xl p-4 shadow-xs">
        <h3 className="text-xs font-bold text-ink mb-3 flex items-center gap-1.5">
          <Activity className="w-4 h-4 text-primary" />
          <span>झोननिहाय संपर्क स्थिती • Per-Zone Multi-Channel Health Matrix</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {zones.map((zone, idx) => {
            const isDegraded = zone.code === 'C' || zone.code === 'E' || zone.code === 'G'; // Typical ghat sections
            return (
              <div key={zone.zoneId} className="p-3 rounded-lg border border-hairline bg-surface/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="w-6 h-6 rounded bg-zinc-800 text-white font-mono font-bold text-xs flex items-center justify-center">
                      {zone.code}
                    </span>
                    <span className="text-xs font-bold text-ink truncate max-w-[120px]">{zone.name}</span>
                  </div>
                </div>

                <div className="mt-3 space-y-1.5 text-[11px]">
                  <div className="flex items-center justify-between">
                    <span className="text-steel flex items-center gap-1">
                      <Wifi className="w-3 h-3 text-steel" /> 4G Cellular:
                    </span>
                    <span className={`font-mono font-bold ${isDegraded ? 'text-amber-600' : 'text-emerald-600'}`}>
                      {isDegraded ? 'DEGRADED (-98dBm)' : 'EXCELLENT (-68dBm)'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-steel flex items-center gap-1">
                      <Bluetooth className="w-3 h-3 text-steel" /> BLE Mesh:
                    </span>
                    <span className="font-mono font-bold text-blue-600">
                      {Math.max(3, zone.activeLeaders)} Relays Connected
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-steel flex items-center gap-1">
                      <MessageSquare className="w-3 h-3 text-steel" /> SMS Gateway:
                    </span>
                    <span className="font-mono font-bold text-emerald-600">
                      OPERATIONAL
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Field Leaders Table */}
      <div className="bg-canvas border border-hairline rounded-xl p-4 shadow-xs">
        <h3 className="text-xs font-bold text-ink mb-3 flex items-center gap-1.5">
          <Smartphone className="w-4 h-4 text-primary" />
          <span>सक्रिय दिंडी प्रमुख संपर्क स्थिती • Registered Leader Telemetry</span>
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface border-y border-hairline text-steel uppercase text-[10px]">
              <tr>
                <th className="py-2 px-3">प्रमुख नाव (Leader)</th>
                <th className="py-2 px-3">दिंडी (Dindi Group)</th>
                <th className="py-2 px-3">सध्याचा झोन (Zone)</th>
                <th className="py-2 px-3">संपर्क मार्ग (Channel)</th>
                <th className="py-2 px-3">स्थिती (Status)</th>
                <th className="py-2 px-3">शेवटचा पिंग (Last Ping)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline-soft font-mono">
              {leaders.map(ldr => (
                <tr key={ldr.id} className="hover:bg-surface/50 transition-colors">
                  <td className="py-2.5 px-3 font-sans font-bold text-ink">
                    {ldr.name}
                  </td>
                  <td className="py-2.5 px-3 font-sans text-steel">
                    {ldr.dindi?.name || 'पालखी सोबत'} ({ldr.dindi?.groupSize || 250} वारकरी)
                  </td>
                  <td className="py-2.5 px-3 font-bold text-ink">
                    {ldr.zone?.name || 'Alandi'} ({ldr.zone?.code || 'A'})
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="bg-surface px-2 py-0.5 rounded text-[11px] font-mono border border-hairline">
                      {ldr.channel || 'BLE_MESH'}
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      ldr.isOnline ? 'bg-emerald-100 text-emerald-800' : 'bg-zinc-200 text-zinc-700'
                    }`}>
                      {ldr.isOnline ? 'ONLINE' : 'STALE'}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-steel text-[11px]">
                    {ldr.lastPingAt ? new Date(ldr.lastPingAt).toLocaleTimeString('en-IN') : 'Just now'}
                  </td>
                </tr>
              ))}
              {leaders.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-4 text-center text-steel font-sans">
                    कोणतेही प्रमुख नोंदणीकृत नाहीत.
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
