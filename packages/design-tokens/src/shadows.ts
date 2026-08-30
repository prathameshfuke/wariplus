/**
 * Ember Atelier shadow system.
 *
 * Source of truth: docs/design.md ("Radius and shadow guidance") — shadows
 * should be broad and low-contrast, e.g. `0 16px 40px rgba(37, 28, 22, 0.08)`.
 * Do not use heavy black shadows or glowing orange halos as a default.
 */

/** CSS box-shadow string for web (Tailwind `boxShadow` / inline styles). */
export const shadowSoft = '0 16px 40px rgba(37, 28, 22, 0.08)';

/**
 * React Native equivalent of `shadowSoft`, matched for visual weight.
 * `rgba(37, 28, 22, 0.08)` -> shadowColor '#251C16' with shadowOpacity 0.08.
 * `elevation` is Android's single-number shadow approximation; there is no
 * exact equivalent of a broad, low-contrast CSS shadow, so it's set to a
 * moderate value that reads as a soft, elevated surface rather than a hard
 * drop shadow.
 */
export const shadowSoftNative = {
  shadowColor: '#251C16',
  shadowOffset: { width: 0, height: 16 },
  shadowOpacity: 0.08,
  shadowRadius: 40,
  elevation: 12,
} as const;
