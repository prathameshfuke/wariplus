'use client';

import React, { useState, useEffect } from 'react';
import { 
  Radio, 
  AlertTriangle, 
  Ambulance, 
  Users, 
  Flame, 
  MapPin, 
  Cpu, 
  Search, 
  Wifi, 
  PlusCircle, 
  Clock, 
  ShieldCheck 
} from 'lucide-react';
import { SunsetStripe } from './SunsetStripe';

export type DashboardTab = 'map' | 'incidents' | 'predictions' | 'resources' | 'connectivity' | 'lostfound' | 'dindis';

interface HeaderProps {
  activeTab: DashboardTab;
  onTabChange: (tab: DashboardTab) => void;
  onOpenEmergency: () => void;
  stats: {
    activeLeaders: number;
    openIncidents: number;
    availableAmbulances: number;
    predictedDangers: number;
  };
  isSocketConnected: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onTabChange,
  onOpenEmergency,
  stats,
  isSocketConnected,
}) => {
  const [time, setTime] = useState<string>('');

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }));
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  const tabs: { id: DashboardTab; label: string; labelMr: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'map', label: 'Route Map', labelMr: 'थेट नकाशा', icon: <MapPin className="w-4 h-4" /> },
    { id: 'incidents', label: 'Incidents', labelMr: 'घटना केंद्र', icon: <AlertTriangle className="w-4 h-4" />, badge: stats.openIncidents },
    { id: 'predictions', label: 'ML Predictions', labelMr: '१५-मि. भाकीत', icon: <Cpu className="w-4 h-4" />, badge: stats.predictedDangers },
    { id: 'resources', label: 'Resources & Fleet', labelMr: 'संसाधने व दल', icon: <Ambulance className="w-4 h-4" /> },
    { id: 'connectivity', label: 'BLE & Connectivity', labelMr: 'मेश कनेक्टिव्हिटी', icon: <Wifi className="w-4 h-4" /> },
    { id: 'lostfound', label: 'Lost & Found', labelMr: 'हरवलेले व्यक्ती', icon: <Search className="w-4 h-4" /> },
    { id: 'dindis', label: 'Dindis & Leaders', labelMr: 'दिंडी प्रमुख', icon: <Users className="w-4 h-4" /> },
  ];

  return (
    <header className="bg-canvas border-b border-hairline-soft sticky top-0 z-40 shadow-sm">
      {/* Top operational status bar */}
      <div className="bg-ink text-white px-4 py-1.5 flex flex-wrap items-center justify-between text-xs">
        <div className="flex items-center space-x-3">
          <span className="flex items-center font-medium space-x-1.5 text-sunshine-300">
            <Radio className={`w-3.5 h-3.5 ${isSocketConnected ? 'animate-pulse text-emerald-400' : 'text-red-400'}`} />
            <span>{isSocketConnected ? 'थेट संकेत प्रणाली सुरू • REALTIME ACTIVE' : 'पुनर्जोडणी सुरू... • RECONNECTING'}</span>
          </span>
          <span className="text-muted">|</span>
          <span className="text-zinc-300 hidden md:inline">पंढरपूर आषाढी वारी २०२६ • Pandharpur Ashadhi Wari Command Grid</span>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1 text-zinc-300">
            <Clock className="w-3 h-3 text-sunshine-500" />
            <span className="font-mono font-medium tracking-wide">{time || 'LIVE UTC+05:30'}</span>
          </div>
          <div className="flex items-center space-x-1 bg-zinc-800 px-2 py-0.5 rounded text-sunshine-300 font-mono">
            <span>MODEL: GB-FORECASTER Δ15</span>
          </div>
        </div>
      </div>

      {/* Main Header Content */}
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-cream border border-beige-deep flex items-center justify-center text-primary font-serif text-2xl font-bold shadow-xs">
            वा
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-bold text-ink tracking-tight font-sans">
                WariPlus
              </h1>
              <span className="text-xs bg-cream-deeper text-ink px-2 py-0.5 rounded-full font-medium border border-beige-deep">
                वारी संचालन केंद्र
              </span>
              <span className="text-xs bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-medium border border-emerald-200 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> नियंत्रण कक्ष (Control Room)
              </span>
            </div>
            <p className="text-xs text-steel">
              Unified Crowd Safety, 15-Minute ML Predictive Forecasting & Emergency Dispatch
            </p>
          </div>
        </div>

        {/* Live KPI Tickers */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          <div className="bg-surface-cream px-3 py-1.5 rounded-md border border-beige-deep flex items-center space-x-2">
            <Users className="w-4 h-4 text-sunshine-700" />
            <div>
              <div className="text-[10px] text-steel font-medium leading-none">सक्रिय प्रमुख • LEADERS</div>
              <div className="text-sm font-bold text-ink font-mono">{stats.activeLeaders}</div>
            </div>
          </div>

          <div className={`px-3 py-1.5 rounded-md border flex items-center space-x-2 ${
            stats.openIncidents > 0 ? 'bg-red-50 border-red-200 text-red-700' : 'bg-surface border-hairline'
          }`}>
            <AlertTriangle className={`w-4 h-4 ${stats.openIncidents > 0 ? 'text-red-600 animate-bounce' : 'text-steel'}`} />
            <div>
              <div className="text-[10px] uppercase font-medium leading-none">आपत्कालीन • OPEN INCIDENTS</div>
              <div className="text-sm font-bold font-mono">{stats.openIncidents}</div>
            </div>
          </div>

          <div className="bg-surface px-3 py-1.5 rounded-md border border-hairline flex items-center space-x-2">
            <Ambulance className="w-4 h-4 text-emerald-600" />
            <div>
              <div className="text-[10px] uppercase text-steel font-medium leading-none">उपलब्ध रुग्णवाहिका • AMBULANCES</div>
              <div className="text-sm font-bold text-ink font-mono">{stats.availableAmbulances}</div>
            </div>
          </div>

          <div className={`px-3 py-1.5 rounded-md border flex items-center space-x-2 ${
            stats.predictedDangers > 0 ? 'bg-amber-50 border-amber-300 text-amber-900 pulse-breach-danger' : 'bg-surface border-hairline'
          }`}>
            <Flame className={`w-4 h-4 ${stats.predictedDangers > 0 ? 'text-primary' : 'text-steel'}`} />
            <div>
              <div className="text-[10px] uppercase font-medium leading-none">भाकीत धोका • 15m DANGER</div>
              <div className="text-sm font-bold font-mono">{stats.predictedDangers} ZONES</div>
            </div>
          </div>

          {/* Quick Action Button */}
          <button
            onClick={onOpenEmergency}
            className="bg-primary hover:bg-primary-deep text-white text-xs font-semibold px-3 py-2 rounded-md shadow-xs transition-colors flex items-center gap-1.5 whitespace-nowrap ml-1"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>आपत्कालीन नोंद (Report)</span>
          </button>
        </div>
      </div>

      {/* Signature Sunset Stripe Under Header */}
      <SunsetStripe height="3px" />

      {/* Operational Navigation Tabs */}
      <div className="bg-surface border-t border-hairline-soft px-4 overflow-x-auto">
        <div className="max-w-7xl mx-auto flex space-x-1">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center space-x-1.5 py-2.5 px-3.5 text-xs font-medium border-b-2 transition-all whitespace-nowrap ${
                  isActive
                    ? 'border-primary text-primary font-semibold bg-canvas'
                    : 'border-transparent text-steel hover:text-ink hover:border-hairline-strong'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                <span className="text-[11px] opacity-75 hidden sm:inline">({tab.labelMr})</span>
                {typeof tab.badge === 'number' && tab.badge > 0 && (
                  <span className={`ml-1 text-[10px] px-1.5 py-0.2 rounded-full font-bold text-white ${
                    tab.id === 'incidents' ? 'bg-red-500' : 'bg-primary'
                  }`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
