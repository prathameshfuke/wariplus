/**
 * AsyncStorage-backed adapter for `useTranslationNative`'s `LocaleStorageAdapter`
 * interface (see packages/i18n/src/useTranslationNative.ts). A stable
 * module-level object, so every screen calling `useTranslationNative(adapter)`
 * shares the same persisted locale.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import type { LocaleStorageAdapter } from '@wariplus/i18n';

export const i18nStorageAdapter: LocaleStorageAdapter = {
  getItem: (key) => AsyncStorage.getItem(key),
  setItem: (key, value) => AsyncStorage.setItem(key, value),
};
