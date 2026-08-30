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
import { useTranslation } from '@wariplus/i18n';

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
  const { t, locale, setLocale } = useTranslation();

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
    { id: 'map', label: t('nav.map'), labelMr: 'थेट नकाशा', icon: <MapPin className="w-4 h-4" /> },
    { id: 'incidents', label: t('nav.incidents'), labelMr: 'घटना केंद्र', icon: <AlertTriangle className="w-4 h-4" />, badge: stats.openIncidents },
    { id: 'predictions', label: t('nav.predictions'), labelMr: '१५-मि. भाकीत', icon: <Cpu className="w-4 h-4" />, badge: stats.predictedDangers },
    { id: 'resources', label: t('nav.resources'), labelMr: 'संसाधने व दल', icon: <Ambulance className="w-4 h-4" /> },
    { id: 'connectivity', label: t('nav.connectivity'), labelMr: 'मेश कनेक्टिव्हिटी', icon: <Wifi className="w-4 h-4" /> },
    { id: 'lostfound', label: t('nav.lostFound'), labelMr: 'हरवलेले व्यक्ती', icon: <Search className="w-4 h-4" /> },
    { id: 'dindis', label: t('nav.dindis'), labelMr: 'दिंडी प्रमुख', icon: <Users className="w-4 h-4" /> },
  ];

  return (
    <header className="bg-canvas border-b border-hairline-soft sticky top-0 z-40 shadow-sm">
      {/* Top operational status bar */}
      <div className="bg-ink text-paper px-4 py-1.5 flex flex-wrap items-center justify-between text-xs">
        <div className="flex items-center space-x-3">
          <span className="flex items-center font-medium space-x-1.5 text-apricot">
            <Radio className={`w-3.5 h-3.5 ${isSocketConnected ? 'animate-pulse text-sage' : 'text-rust'}`} />
            <span>{isSocketConnected ? 'थेट संकेत प्रणाली सुरू • REALTIME ACTIVE' : 'पुनर्जोडणी सुरू... • RECONNECTING'}</span>
          </span>
          <span className="text-stone">|</span>
          <span className="text-clay hidden md:inline">पंढरपूर आषाढी वारी २०२६ • Pandharpur Ashadhi Wari Command Grid</span>
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1 text-clay">
            <Clock className="w-3 h-3 text-apricot" />
            <span className="font-mono font-medium tracking-wide">{time || 'LIVE UTC+05:30'}</span>
          </div>
          <div className="flex items-center space-x-1 bg-charcoal px-2 py-0.5 rounded text-apricot font-mono">
            <span>MODEL: GB-FORECASTER Δ15</span>
          </div>
        </div>
      </div>

      {/* Main Header Content */}
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-cream border border-clay flex items-center justify-center text-ember font-display text-2xl font-bold shadow-soft">
            वा
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-bold text-ink tracking-tight font-product">
                WariPlus
              </h1>
              <span className="text-xs bg-clay text-ink px-2 py-0.5 rounded-full font-medium border border-clay">
                वारी संचालन केंद्र
              </span>
              <span className="text-xs bg-sage/15 text-sage px-2 py-0.5 rounded-full font-medium border border-sage/30 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> नियंत्रण कक्ष (Control Room)
              </span>
            </div>
            <p className="text-xs text-charcoal">
              Unified Crowd Safety, 15-Minute ML Predictive Forecasting & Emergency Dispatch
            </p>
          </div>
        </div>

        {/* Live KPI Tickers */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          <div className="bg-paper px-3 py-1.5 rounded-md border border-clay flex items-center space-x-2">
            <Users className="w-4 h-4 text-blueGray" />
            <div>
              <div className="text-[10px] text-charcoal font-medium leading-none">सक्रिय प्रमुख • LEADERS</div>
              <div className="text-lg font-bold text-ink font-display leading-tight">{stats.activeLeaders}</div>
            </div>
          </div>

          <div className={`px-3 py-1.5 rounded-md border flex items-center space-x-2 ${
            stats.openIncidents > 0 ? 'bg-rust/10 border-rust/30 text-rust' : 'bg-paper border-clay'
          }`}>
            <AlertTriangle className={`w-4 h-4 ${stats.openIncidents > 0 ? 'text-rust animate-bounce' : 'text-stone'}`} />
            <div>
              <div className="text-[10px] uppercase font-medium leading-none">आपत्कालीन • OPEN INCIDENTS</div>
              <div className="text-lg font-bold font-display leading-tight">{stats.openIncidents}</div>
            </div>
          </div>

          <div className="bg-paper px-3 py-1.5 rounded-md border border-clay flex items-center space-x-2">
            <Ambulance className="w-4 h-4 text-sage" />
            <div>
              <div className="text-[10px] uppercase text-charcoal font-medium leading-none">उपलब्ध रुग्णवाहिका • AMBULANCES</div>
              <div className="text-lg font-bold text-ink font-display leading-tight">{stats.availableAmbulances}</div>
            </div>
          </div>

          <div className={`px-3 py-1.5 rounded-md border flex items-center space-x-2 ${
            stats.predictedDangers > 0 ? 'bg-apricot border-burnt/40 text-burnt pulse-breach-danger' : 'bg-paper border-clay'
          }`}>
            <Flame className={`w-4 h-4 ${stats.predictedDangers > 0 ? 'text-ember' : 'text-stone'}`} />
            <div>
              <div className="text-[10px] uppercase font-medium leading-none">भाकीत धोका • 15m DANGER</div>
              <div className="text-lg font-bold font-display leading-tight">{stats.predictedDangers} ZONES</div>
            </div>
          </div>

          {/* Language Toggle */}
          <div className="flex items-center bg-paper border border-clay rounded-md overflow-hidden text-xs font-semibold shrink-0">
            <button
              type="button"
              onClick={() => setLocale('en')}
              aria-pressed={locale === 'en'}
              className={`px-2 py-1.5 transition-colors ${
                locale === 'en' ? 'bg-ember text-white' : 'text-charcoal hover:text-ink'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLocale('mr')}
              aria-pressed={locale === 'mr'}
              className={`px-2 py-1.5 transition-colors ${
                locale === 'mr' ? 'bg-ember text-white' : 'text-charcoal hover:text-ink'
              }`}
            >
              मर
            </button>
          </div>

          {/* Quick Action Button */}
          <button
            onClick={onOpenEmergency}
            className="bg-ember hover:bg-burnt text-white text-xs font-semibold px-3 py-2 rounded-md shadow-soft transition-colors flex items-center gap-1.5 whitespace-nowrap ml-1"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>आपत्कालीन नोंद (Report)</span>
          </button>
        </div>
      </div>

      {/* Operational Navigation Tabs */}
      <div className="bg-cream border-t border-clay px-4 overflow-x-auto">
        <div className="max-w-7xl mx-auto flex space-x-1">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center space-x-1.5 py-2.5 px-3.5 text-xs font-medium border-b-2 transition-all whitespace-nowrap ${
                  isActive
                    ? 'border-ember text-ember font-semibold bg-paper'
                    : 'border-transparent text-charcoal hover:text-ink hover:border-clay'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {locale === 'en' && (
                  <span className="text-[11px] opacity-75 hidden sm:inline">({tab.labelMr})</span>
                )}
                {typeof tab.badge === 'number' && tab.badge > 0 && (
                  <span className={`ml-1 text-[10px] px-1.5 py-0.2 rounded-full font-bold text-white ${
                    tab.id === 'incidents' ? 'bg-rust' : 'bg-ember'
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
