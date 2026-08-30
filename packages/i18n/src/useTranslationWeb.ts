'use client';

import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { DEFAULT_LOCALE, getTranslator, isSupportedLocale, Locale, TranslateFn } from './core';

const STORAGE_KEY = 'wariplus.locale';

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: TranslateFn;
}

const I18nContext = createContext<I18nContextValue | undefined>(undefined);

// Minimal Web Storage shape, declared locally so this file doesn't require
// the DOM lib (some tsconfigs in this monorepo — e.g. the root/backend
// config — target Node only and don't include "dom" in `lib`).
interface WebStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function getBrowserLocalStorage(): WebStorageLike | undefined {
  // Reached via globalThis (not a bare `window` reference) so this file
  // type-checks even under a Node-only tsconfig (no "dom" lib) — while
  // still correctly guarding SSR at runtime (this module runs inside
  // Next.js, where layout/page rendering can happen on the server).
  const globalWindow = (globalThis as Record<string, unknown>)['window'] as
    | { localStorage?: WebStorageLike }
    | undefined;
  return globalWindow?.localStorage;
}

function readStoredLocale(): Locale {
  try {
    const storage = getBrowserLocalStorage();
    const stored = storage?.getItem(STORAGE_KEY) ?? null;
    if (isSupportedLocale(stored)) {
      return stored;
    }
  } catch {
    // localStorage can throw (privacy mode, disabled storage, etc). Fall back silently.
  }
  return DEFAULT_LOCALE;
}

function persistLocale(locale: Locale): void {
  try {
    getBrowserLocalStorage()?.setItem(STORAGE_KEY, locale);
  } catch {
    // Ignore write failures (quota exceeded, disabled storage, etc).
  }
}

export interface I18nProviderProps {
  children: React.ReactNode;
  /** Optional override, mainly for tests/storybook. Defaults to 'en'. */
  defaultLocale?: Locale;
}

/**
 * Web (Next.js/React) i18n provider. Must run client-side since it reads
 * from localStorage; wrap it in a 'use client' boundary at the app root
 * (e.g. apps/dashboard/src/app/providers.tsx) when used from a Server
 * Component layout.
 */
export const I18nProvider: React.FC<I18nProviderProps> = ({ children, defaultLocale }) => {
  const [locale, setLocaleState] = useState<Locale>(() => {
    if (defaultLocale && !getBrowserLocalStorage()) {
      return defaultLocale;
    }
    return readStoredLocale();
  });

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    persistLocale(next);
  }, []);

  const t = useMemo(() => getTranslator(locale), [locale]);

  const value = useMemo<I18nContextValue>(() => ({ locale, setLocale, t }), [locale, setLocale, t]);

  return React.createElement(I18nContext.Provider, { value }, children);
};

/**
 * useTranslation() — web hook. Returns { t, locale, setLocale }.
 * Must be used within an <I18nProvider>.
 */
export function useTranslation(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useTranslation() must be used within an <I18nProvider>');
  }
  return ctx;
}
