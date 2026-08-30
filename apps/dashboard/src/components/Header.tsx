'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import {
  AlertTriangle,
  Ambulance,
  Users,
  MapPin,
  Cpu,
  Search,
  Wifi,
  PlusCircle,
  ChevronDown,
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
  const [dateLabel, setDateLabel] = useState<string>('');
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  const { t, locale, setLocale } = useTranslation();

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setDateLabel(now.toLocaleString(locale === 'mr' ? 'mr-IN' : 'en-IN', {
        day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
      }));
    };
    update();
    const interval = setInterval(update, 30000);
    return () => clearInterval(interval);
  }, [locale]);

  // Close the More menu on outside click or Escape
  useEffect(() => {
    if (!isMoreOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setIsMoreOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMoreOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [isMoreOpen]);

  const primaryTabs: { id: DashboardTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'map', label: t('nav.map'), icon: <MapPin className="w-4 h-4" /> },
    { id: 'incidents', label: t('nav.incidents'), icon: <AlertTriangle className="w-4 h-4" />, badge: stats.openIncidents },
    { id: 'predictions', label: t('nav.predictions'), icon: <Cpu className="w-4 h-4" />, badge: stats.predictedDangers },
  ];

  const moreTabs: { id: DashboardTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'resources', label: t('nav.resources'), icon: <Ambulance className="w-4 h-4" /> },
    { id: 'connectivity', label: t('nav.connectivity'), icon: <Wifi className="w-4 h-4" /> },
    { id: 'lostfound', label: t('nav.lostFound'), icon: <Search className="w-4 h-4" /> },
    { id: 'dindis', label: t('nav.dindis'), icon: <Users className="w-4 h-4" /> },
  ];

  const isMoreActive = moreTabs.some(tab => tab.id === activeTab);

  return (
    <header className="bg-paper border-b border-clay sticky top-0 z-40">
      {/* Quiet context strip */}
      <div className="bg-cream border-b border-clay px-4 py-1.5 flex items-center justify-between text-[11px] text-stone">
        <div className="flex items-center gap-2">
          <span
            className={`w-1.5 h-1.5 rounded-full ${isSocketConnected ? 'bg-sage' : 'bg-rust'}`}
            aria-hidden="true"
          />
          <span className="text-charcoal">
            {isSocketConnected ? t('header.liveConnected') : t('header.reconnecting')}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden sm:inline border-l border-clay pl-3 font-mono">{dateLabel}</span>
        </div>
      </div>

      {/* Main bar: brand + primary nav + language + CTA */}
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6 min-w-0">
          <div className="flex items-center gap-2.5 shrink-0">
            <Image
              src="/logo.png"
              alt={t('header.brand')}
              width={950}
              height={600}
              className="h-8 w-auto shrink-0"
              priority
            />
            <div className="hidden md:block leading-tight border-l border-clay pl-2.5">
              <h1 className="text-sm font-bold text-ink tracking-tight font-product leading-none">
                {t('header.brand')}
              </h1>
              <span className="text-[11px] text-stone">{t('header.controlRoom')}</span>
            </div>
          </div>

          {/* Primary nav: 3 destinations */}
          <nav className="flex items-center gap-1">
            {primaryTabs.map(tab => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => onTabChange(tab.id)}
                  className={`relative flex items-center gap-1.5 py-2 px-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
                    isActive ? 'border-ember text-ember' : 'border-transparent text-charcoal hover:text-ink'
                  }`}
                >
                  {tab.icon}
                  <span className="hidden sm:inline">{tab.label}</span>
                  {typeof tab.badge === 'number' && tab.badge > 0 && (
                    <span className={`text-[10px] leading-none px-1.5 py-0.5 rounded-full font-bold text-white ${
                      tab.id === 'incidents' ? 'bg-rust' : 'bg-ember'
                    }`}>
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}

            {/* More menu */}
            <div className="relative" ref={moreRef}>
              <button
                onClick={() => setIsMoreOpen(v => !v)}
                aria-haspopup="menu"
                aria-expanded={isMoreOpen}
                className={`flex items-center gap-1 py-2 px-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
                  isMoreActive ? 'border-ember text-ember' : 'border-transparent text-charcoal hover:text-ink'
                }`}
              >
                <span>{t('header.more')}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isMoreOpen ? 'rotate-180' : ''}`} />
              </button>

              {isMoreOpen && (
                <div
                  role="menu"
                  className="absolute left-0 top-full mt-1 w-56 bg-paper border border-clay rounded-lg shadow-soft py-1.5 z-50"
                >
                  {moreTabs.map(tab => (
                    <button
                      key={tab.id}
                      role="menuitem"
                      onClick={() => { onTabChange(tab.id); setIsMoreOpen(false); }}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-xs font-medium transition-colors ${
                        activeTab === tab.id ? 'text-ember bg-apricot/40' : 'text-charcoal hover:bg-cream hover:text-ink'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        {tab.icon}
                        {tab.label}
                      </span>
                      {typeof tab.badge === 'number' && tab.badge > 0 && (
                        <span className="text-[10px] leading-none px-1.5 py-0.5 rounded-full font-bold text-white bg-ember">
                          {tab.badge}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </nav>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Language Toggle */}
          <div className="flex items-center bg-cream border border-clay rounded-md overflow-hidden text-xs font-semibold">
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

          {/* Primary CTA */}
          <button
            onClick={onOpenEmergency}
            className="bg-ember hover:bg-burnt text-white text-xs font-semibold px-3 py-2 rounded-md shadow-soft transition-colors flex items-center gap-1.5 whitespace-nowrap"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>{t('header.reportEmergency')}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
