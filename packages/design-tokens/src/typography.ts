/**
 * Ember Atelier typography system.
 *
 * Source of truth: docs/design.md ("Typography system" section) — three
 * complementary roles instead of one generic sans-serif family:
 *
 * - `display`: large page titles, campaign statements, emotional emphasis.
 *   Use sparingly.
 * - `product`: navigation, body copy, form labels, buttons, everyday UI text.
 *   This is the default face for most product UI.
 * - `mono`: IDs, timestamps, metadata, status stamps, data labels.
 *
 * Each stack is exported as an array of font names (most-preferred first,
 * generic fallback last) so it can be spread directly into:
 * - a Tailwind `fontFamily` config (`fontFamily: { display: fontStacks.display }`)
 * - a React Native `fontFamily` string (`fontStacks.display[0]`, since RN takes
 *   a single family name rather than a CSS-style fallback list)
 */
export const fontStacks = {
  /** Large page titles, campaign statements, product philosophy, emotional emphasis. Use sparingly. */
  display: ['DM Serif Display', 'Fraunces', 'Newsreader', 'serif'],
  /** Navigation, body copy, form labels, buttons, everyday interaction text. */
  product: ['Manrope', 'Plus Jakarta Sans', 'Avenir Next', 'sans-serif'],
  /** IDs, timestamps, metadata, status stamps, data labels, small system notes. */
  mono: ['DM Mono', 'IBM Plex Mono', 'monospace'],
} as const;

export type FontRole = keyof typeof fontStacks;

/**
 * Convenience single-family-name accessor for React Native, which takes a
 * single `fontFamily` string per `Text`/`StyleSheet` rule rather than a
 * CSS-style fallback list. Pick the first font in each stack (the primary
 * webfont) — the app is expected to bundle/link that font at runtime.
 */
export const nativeFontFamily: Record<FontRole, string> = {
  display: fontStacks.display[0],
  product: fontStacks.product[0],
  mono: fontStacks.mono[0],
};
