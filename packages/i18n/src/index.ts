// Core (framework-agnostic)
export type { Locale, Dictionary, NestedStringDictionary, TranslateFn } from './core';
export { getTranslator, isSupportedLocale, dictionaries, DEFAULT_LOCALE } from './core';

// Web (Next.js / React DOM)
export { I18nProvider, useTranslation } from './useTranslationWeb';
export type { I18nProviderProps } from './useTranslationWeb';

// Native (React Native / Expo) — explicitly named so it never collides
// with the web `useTranslation` export. Both can be imported from this
// same barrel; a consumer picks the one for its platform explicitly,
// since Next.js/webpack and Expo/Metro platform-extension resolution
// does not reliably share one package.
export { useTranslationNative, NATIVE_DEFAULT_LOCALE } from './useTranslationNative';
export type { LocaleStorageAdapter, UseTranslationNativeResult } from './useTranslationNative';
