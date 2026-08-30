import en from './dictionaries/en.json';
import mr from './dictionaries/mr.json';

/**
 * Supported locales for WariPlus. English is the default for the web
 * dashboard (operator/control-room audience); Marathi is the default for
 * the field mobile app (non-technical, Marathi-first audience).
 */
export type Locale = 'en' | 'mr';

/**
 * Recursive "nested string dictionary" shape. Every leaf must be a string;
 * every branch is a further nested object. Derived from the shape of
 * en.json so adding/removing a key there is reflected in the type.
 */
export type NestedStringDictionary = {
  [key: string]: string | NestedStringDictionary;
};

export type Dictionary = typeof en;

export const dictionaries: Record<Locale, Dictionary> = {
  en: en as Dictionary,
  mr: mr as Dictionary,
};

export const DEFAULT_LOCALE: Locale = 'en';

export type TranslateFn = (key: string, vars?: Record<string, string>) => string;

/**
 * Resolves a dot-path (e.g. "nav.map") against a nested dictionary object.
 * Returns undefined if any segment along the path is missing or not an
 * object/string as expected.
 */
function resolvePath(dict: NestedStringDictionary, path: string): unknown {
  const segments = path.split('.');
  let current: unknown = dict;
  for (const segment of segments) {
    if (
      current === null ||
      typeof current !== 'object' ||
      !(segment in (current as Record<string, unknown>))
    ) {
      return undefined;
    }
    current = (current as Record<string, unknown>)[segment];
  }
  return current;
}

/**
 * Interpolates `{{varName}}` placeholders in a string with values from
 * `vars`. Any placeholder without a matching var is left untouched.
 */
function interpolate(template: string, vars?: Record<string, string>): string {
  if (!vars) return template;
  return template.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (match, name: string) => {
    return Object.prototype.hasOwnProperty.call(vars, name) ? vars[name] : match;
  });
}

/**
 * Builds a translator function bound to a given locale.
 *
 * - Dot-path lookup: t('nav.map')
 * - Interpolation: t('greeting', { name: 'Ram' }) against "Hello {{name}}"
 * - Never throws. A missing key logs a console.warn and returns the key
 *   itself as a visible fallback, so a field app never crashes because a
 *   translation string is missing.
 */
export function getTranslator(locale: Locale): TranslateFn {
  const dict = dictionaries[locale] ?? dictionaries[DEFAULT_LOCALE];

  return function t(key: string, vars?: Record<string, string>): string {
    const value = resolvePath(dict as unknown as NestedStringDictionary, key);

    if (typeof value !== 'string') {
      // eslint-disable-next-line no-console
      console.warn(`[@wariplus/i18n] Missing translation for key "${key}" (locale: "${locale}")`);
      return key;
    }

    return interpolate(value, vars);
  };
}

export function isSupportedLocale(value: unknown): value is Locale {
  return value === 'en' || value === 'mr';
}
