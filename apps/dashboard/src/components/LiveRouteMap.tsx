'use client';

import React, { useState } from 'react';
import { ZoneState } from '../lib/api';
import { 
  Users, 
  AlertTriangle, 
  Flame, 
  TrendingUp, 
  CheckCircle2, 
  ShieldAlert, 
  Eye, 
  Navigation, 
  Compass 
} from 'lucide-react';

interface LiveRouteMapProps {
  zones: ZoneState[];
  selectedZone: ZoneState | null;
  onSelectZone: (zone: ZoneState) => void;
  onSimulateSurge?: (zoneId: string) => void;
}

export const LiveRouteMap: React.FC<LiveRouteMapProps> = ({
  zones,
  selectedZone,
  onSelectZone,
  onSimulateSurge
}) => {
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'DANGER' | 'WARNING' | 'SAFE'>('ALL');

  // Hardcoded geographic progression coordinates along the 250km Alandi to Pandharpur route
  const routePoints: Record<string, { km: number; x: number; y: number; landmark: string; landmarkMr: string }> = {
    'A': { km: 0, x: 80, y: 70, landmark: 'Alandi (आळंदी)', landmarkMr: 'संत ज्ञानेश्वर समाधी मंदिर' },
    'B': { km: 28, x: 190, y: 130, landmark: 'Pune City (पुणे)', landmarkMr: 'पुणे मुक्काम व संगम' },
    'C': { km: 58, x: 300, y: 190, landmark: 'Saswad (सासवड)', landmarkMr: 'दिवे घाट व सोपानदेव मंदिर' },
    'D': { km: 92, x: 420, y: 220, landmark: 'Jejuri (जेजुरी)', landmarkMr: 'खंडोबा गड व पालखी मुक्काम' },
    'E': { km: 125, x: 530, y: 280, landmark: 'Lonand (लोणंद)', landmarkMr: 'नीरा नदी स्नान व विश्राम' },
    'F': { km: 165, x: 650, y: 320, landmark: 'Phaltan (फलटण)', landmarkMr: 'विमानतळ मैदान मुक्काम' },
    'G': { km: 205, x: 770, y: 350, landmark: 'Natepute (नातेपुते)', landmarkMr: 'धर्मशाळा व चढाव घाट' },
    'H': { km: 248, x: 890, y: 390, landmark: 'Pandharpur (पंढरपूर)', landmarkMr: 'श्री विठ्ठल रुक्मिणी मंदिर, चंद्रभागा' },
  };

  const filteredZones = zones.filter(z => {
    if (filterStatus === 'ALL') return true;
    return z.status === filterStatus || z.predictedStatus === filterStatus;
  });

  const getStatusColor = (status: 'SAFE' | 'WARNING' | 'DANGER') => {
    switch (status) {
      case 'DANGER':
        return {
          badge: 'bg-red-100 text-red-800 border-red-300',
          fill: '#dc2626',
          stroke: '#991b1b',
          glow: 'rgba(220,38,38,0.4)',
          text: 'text-red-700',
        };
      case 'WARNING':
        return {
          badge: 'bg-amber-100 text-amber-900 border-amber-300',
          fill: '#ffa110',
          stroke: '#d97706',
          glow: 'rgba(255,161,16,0.4)',
          text: 'text-amber-700',
        };
      default:
        return {
          badge: 'bg-emerald-100 text-emerald-800 border-emerald-300',
          fill: '#16a34a',
          stroke: '#15803d',
          glow: 'rgba(22,163,74,0.3)',
          text: 'text-emerald-700',
        };
    }
  };

  return (
    <div className="space-y-4">
      {/* Route Corridor Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-canvas p-3 rounded-lg border border-hairline shadow-xs">
        <div className="flex items-center space-x-2">
          <Navigation className="w-4 h-4 text-primary" />
          <h2 className="text-sm font-bold text-ink">
            आषाढी वारी २५० किमी मार्ग नियंत्रण नकाशा • 250km Operational Pilgrimage Corridor
          </h2>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center space-x-1.5 text-xs">
          <span className="text-steel mr-1 font-medium">Filter:</span>
          {(['ALL', 'DANGER', 'WARNING', 'SAFE'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-colors border ${
                filterStatus === st
                  ? 'bg-ink text-white border-ink'
                  : 'bg-surface text-steel border-hairline hover:bg-canvas'
              }`}
            >
              {st === 'ALL' && 'All Zones (सर्व)'}
              {st === 'DANGER' && '🔴 Danger (धोका)'}
              {st === 'WARNING' && '🟡 Warning (इशारा)'}
              {st === 'SAFE' && '🟢 Safe (सुरक्षित)'}
            </button>
          ))}
        </div>
      </div>

      {/* SVG Interactive Corridor Map Canvas */}
      <div className="bg-gradient-to-b from-[#fffcf5] to-[#fcfaf2] rounded-xl border border-beige-deep p-4 relative overflow-hidden shadow-xs">
        <div className="flex items-center justify-between text-xs text-steel mb-2 border-b border-beige-deep pb-2">
          <div className="flex items-center space-x-2">
            <Compass className="w-3.5 h-3.5 text-primary" />
            <span className="font-medium text-ink">आळंदी (Alandi) ➔ पंढरपूर (Pandharpur) मुख्य पालखी महामार्ग</span>
          </div>
          <div className="flex items-center space-x-4">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> Safe (&lt;60%)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-sunshine-700 inline-block" /> Warning (60-85%)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-600 inline-block animate-pulse" /> Danger (&gt;85% or 15m Breach)
            </span>
          </div>
        </div>

        {/* SVG Route Visualization */}
        <div className="w-full overflow-x-auto py-4">
          <svg viewBox="0 0 980 480" className="w-full min-w-[760px] h-[340px]">
            <defs>
              {/* Sunset route line gradient */}
              <linearGradient id="routeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#16a34a" />
                <stop offset="45%" stopColor="#ffa110" />
                <stop offset="85%" stopColor="#fa520f" />
                <stop offset="100%" stopColor="#dc2626" />
              </linearGradient>

              {/* Shadow filter */}
              <filter id="dropShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="1" dy="3" stdDeviation="3" floodOpacity="0.15" />
              </filter>
            </defs>

            {/* Background corridor highway path */}
            <path
              d="M 80 70 Q 140 100 190 130 T 300 190 T 420 220 T 530 280 T 650 320 T 770 350 T 890 390"
              fill="none"
              stroke="#e5e5e5"
              strokeWidth="20"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Active route gradient centerline */}
            <path
              d="M 80 70 Q 140 100 190 130 T 300 190 T 420 220 T 530 280 T 650 320 T 770 350 T 890 390"
              fill="none"
              stroke="url(#routeGradient)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray="6 3"
              className="animate-pulse"
            />

            {/* Route Milepost Nodes */}
            {zones.map((zone) => {
              const pt = routePoints[zone.code] || { km: 50, x: 200, y: 150, landmark: zone.name, landmarkMr: '' };
              const isSelected = selectedZone?.zoneId === zone.zoneId;
              const isDanger = zone.status === 'DANGER' || zone.predictedStatus === 'DANGER';
              const isWarning = zone.status === 'WARNING' || zone.predictedStatus === 'WARNING';
              const colors = getStatusColor(zone.predictedStatus || zone.status);

              return (
                <g 
                  key={zone.zoneId} 
                  className="cursor-pointer transition-transform hover:scale-105"
                  onClick={() => onSelectZone(zone)}
                >
                  {/* Outer pulse aura for Danger / Warning */}
                  {isDanger && (
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="32"
                      fill="none"
                      stroke="#dc2626"
                      strokeWidth="2"
                      strokeOpacity="0.4"
                      className="animate-ping"
                    />
                  )}

                  {/* Marker Base Ring */}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isSelected ? "22" : "18"}
                    fill="#ffffff"
                    stroke={isSelected ? '#fa520f' : colors.stroke}
                    strokeWidth={isSelected ? "4" : "2.5"}
                    filter="url(#dropShadow)"
                  />

                  {/* Inner Status Dot */}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isSelected ? "11" : "9"}
                    fill={colors.fill}
                  />

                  {/* Zone Code Label inside circle */}
                  <text
                    x={pt.x}
                    y={pt.y + 4}
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="11"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    {zone.code}
                  </text>

                  {/* Top Flag / Callout */}
                  <foreignObject
                    x={pt.x - 70}
                    y={pt.y - 65}
                    width="140"
                    height="55"
                    className="overflow-visible pointer-events-none"
                  >
                    <div className="flex flex-col items-center">
                      <div className={`px-2 py-0.5 rounded shadow-sm text-[10px] font-bold border flex items-center gap-1 ${
                        isSelected 
                          ? 'bg-ink text-white border-ink' 
                          : isDanger 
                            ? 'bg-red-50 text-red-800 border-red-300 animate-bounce' 
                            : 'bg-white text-ink border-hairline'
                      }`}>
                        <span>{zone.code}: {pt.landmark.split(' ')[0]}</span>
                        <span className="font-mono text-[9px] opacity-80">({zone.currentDensity} /m²)</span>
                      </div>
                      {zone.predictedStatus === 'DANGER' && (
                        <span className="text-[9px] bg-red-600 text-white font-bold px-1.5 py-0.2 rounded-full mt-0.5 animate-pulse">
                          १५ मि. धोका (Breach)
                        </span>
                      )}
                    </div>
                  </foreignObject>

                  {/* Bottom Milestone Landmark & KM */}
                  <text
                    x={pt.x}
                    y={pt.y + 35}
                    textAnchor="middle"
                    fill="#2c2c2c"
                    fontSize="11"
                    fontWeight="600"
                  >
                    {pt.landmark}
                  </text>
                  <text
                    x={pt.x}
                    y={pt.y + 48}
                    textAnchor="middle"
                    fill="#6a6a6a"
                    fontSize="9.5"
                    fontFamily="monospace"
                  >
                    {pt.km} KM • {zone.activeLeaders} दिंडी प्रमुख
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Selected Zone Deep Dive Drawer / Panel */}
      {selectedZone && (
        <div className="bg-canvas border border-primary rounded-xl p-4 shadow-sm bg-sunset-glow">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-hairline-soft pb-3">
            <div className="flex items-center space-x-3">
              <span className="w-9 h-9 rounded-lg bg-primary text-white flex items-center justify-center font-mono font-bold text-base">
                {selectedZone.code}
              </span>
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="text-base font-bold text-ink">
                    झोन {selectedZone.code} — {selectedZone.name}
                  </h3>
                  <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${getStatusColor(selectedZone.status).badge}`}>
                    STATUS: {selectedZone.status}
                  </span>
                  {selectedZone.predictedStatus !== selectedZone.status && (
                    <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${getStatusColor(selectedZone.predictedStatus).badge} flex items-center gap-1`}>
                      <Flame className="w-3 h-3 text-primary" />
                      PREDICTED (15m): {selectedZone.predictedStatus}
                    </span>
                  )}
                </div>
                <p className="text-xs text-steel mt-0.5">
                  क्षेत्रफळ: {selectedZone.areaM2.toLocaleString()} m² • सुरक्षित क्षमता (Safe Capacity): {selectedZone.safeCapacity.toLocaleString()} भाविक
                </p>
              </div>
            </div>

            {/* Quick Actions for Selected Zone */}
            <div className="flex items-center gap-2">
              {onSimulateSurge && (
                <button
                  onClick={() => onSimulateSurge(selectedZone.zoneId)}
                  className="bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold px-3 py-1.5 rounded-md shadow-xs transition-colors flex items-center gap-1.5"
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>कृत्रिम गर्दी वाढवा (Simulate Surge)</span>
                </button>
              )}
            </div>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3">
            <div className="bg-surface-cream p-3 rounded-lg border border-beige-deep">
              <div className="text-[11px] text-steel font-medium">सध्याची घनता (Observed Density)</div>
              <div className="text-xl font-bold font-mono text-ink mt-0.5">
                {selectedZone.currentDensity} <span className="text-xs font-normal text-steel">people/m²</span>
              </div>
              <div className="text-[10px] text-steel mt-1 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                थेट सेन्सर व लीडर पिंग
              </div>
            </div>

            <div className="bg-surface p-3 rounded-lg border border-hairline">
              <div className="text-[11px] text-steel font-medium">१५-मि. भाकीत (ML Forecast Density)</div>
              <div className={`text-xl font-bold font-mono mt-0.5 ${
                (selectedZone.predictedDensityT15 || selectedZone.currentDensity) > 2.5 ? 'text-red-600' : 'text-primary'
              }`}>
                {(selectedZone.predictedDensityT15 || selectedZone.currentDensity + 0.3).toFixed(2)}{' '}
                <span className="text-xs font-normal text-steel">people/m²</span>
              </div>
              <div className="text-[10px] text-primary mt-1 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                Gradient Boosting Δ-Density
              </div>
            </div>

            <div className="bg-surface p-3 rounded-lg border border-hairline">
              <div className="text-[11px] text-steel font-medium">अंदाजित गर्दी संख्या (Crowd Estimate)</div>
              <div className="text-xl font-bold font-mono text-ink mt-0.5">
                {selectedZone.predictedCrowdT15 
                  ? selectedZone.predictedCrowdT15.toLocaleString() 
                  : Math.round(selectedZone.currentDensity * selectedZone.areaM2).toLocaleString()}
              </div>
              <div className="text-[10px] text-steel mt-1">
                मर्यादा: {selectedZone.safeCapacity.toLocaleString()}
              </div>
            </div>

            <div className="bg-surface p-3 rounded-lg border border-hairline">
              <div className="text-[11px] text-steel font-medium">सक्रिय दिंडी प्रमुख (Active Leaders)</div>
              <div className="text-xl font-bold font-mono text-ink mt-0.5">
                {selectedZone.activeLeaders}
              </div>
              <div className="text-[10px] text-emerald-700 mt-1 flex items-center gap-1">
                <Users className="w-3 h-3" /> BLE Mesh + Cellular Sync
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
