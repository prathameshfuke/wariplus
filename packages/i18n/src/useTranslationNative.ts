import { useCallback, useEffect, useMemo, useState } from 'react';
import { DEFAULT_LOCALE, getTranslator, isSupportedLocale, Locale, TranslateFn } from './core';

/**
 * Native default locale is English, with Marathi available as an explicit
 * toggle (see apps/mobile/app/(tabs)/profile.tsx's language picker). This
 * matches the web dashboard's default and was set explicitly by product
 * decision — an earlier iteration defaulted to Marathi for the
 * non-technical field audience, but was changed back to English-first.
 */
export const NATIVE_DEFAULT_LOCALE: Locale = 'en';

const STORAGE_KEY = 'wariplus.locale';

/**
 * Minimal storage-adapter interface so this file has zero hard dependency
 * on any concrete storage package. `apps/mobile` should pass an adapter
 * backed by `@react-native-async-storage/async-storage`, e.g.:
 *
 *   import AsyncStorage from '@react-native-async-storage/async-storage';
 *   const adapter: LocaleStorageAdapter = {
 *     getItem: () => AsyncStorage.getItem(STORAGE_KEY),
 *     setItem: (v) => AsyncStorage.setItem(STORAGE_KEY, v),
 *   };
 *
 * IMPORTANT: `@react-native-async-storage/async-storage` is NOT a
 * dependency of `@wariplus/i18n` and is never imported directly here.
 * apps/mobile must install it itself and supply the adapter below.
 * Without an adapter, this hook falls back to an in-memory store (state
 * is lost on app restart) so the module still works — and monorepo-wide
 * type-checking/build tooling never breaks — before that dependency
 * exists.
 */
export interface LocaleStorageAdapter {
  getItem: (key: string) => Promise<string | null> | string | null;
  setItem: (key: string, value: string) => Promise<void> | void;
}

// Module-level in-memory fallback store, used whenever no storage adapter
// is supplied (or before an async adapter resolves).
let memoryLocale: Locale | undefined;

export interface UseTranslationNativeResult {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: TranslateFn;
}

/**
 * useTranslationNative() — React Native hook, same public shape as the web
 * useTranslation(): { t, locale, setLocale }.
 *
 * No React Context is used (kept as a plain hook + module-level fallback
 * store) so it can be dropped into any screen without an app-wide
 * provider. Persistence is best-effort via the optional `storage` adapter;
 * without one, locale choice only lives for the current app session.
 */
export function useTranslationNative(
  storage?: LocaleStorageAdapter,
  defaultLocale: Locale = NATIVE_DEFAULT_LOCALE
): UseTranslationNativeResult {
  const [locale, setLocaleState] = useState<Locale>(() => memoryLocale ?? defaultLocale);

  useEffect(() => {
    let cancelled = false;

    async function loadPersisted() {
      if (!storage) return;
      try {
        const stored = await storage.getItem(STORAGE_KEY);
        if (!cancelled && isSupportedLocale(stored)) {
          memoryLocale = stored;
          setLocaleState(stored);
        }
      } catch {
        // Storage read failed (e.g. adapter not ready). Keep current locale.
      }
    }

    loadPersisted();
    return () => {
      cancelled = true;
    };
    // Intentionally run once per mounted hook instance; `storage` is
    // expected to be a stable reference from the caller.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setLocale = useCallback(
    (next: Locale) => {
      memoryLocale = next;
      setLocaleState(next);
      if (storage) {
        try {
          void storage.setItem(STORAGE_KEY, next);
        } catch {
          // Best-effort persistence only; never crash the app over it.
        }
      }
    },
    [storage]
  );

  const t = useMemo(() => getTranslator(locale), [locale]);

  return { locale, setLocale, t };
}

export { DEFAULT_LOCALE };
