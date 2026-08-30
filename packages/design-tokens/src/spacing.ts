/**
 * Ember Atelier spacing scale.
 *
 * Source of truth: docs/design.md ("Spacing and proportions") — 8px base
 * spacing, with larger 24-40px section intervals.
 *
 * Values are unitless numbers (px on web, density-independent points on
 * React Native) so this one object works for both a Tailwind `spacing`
 * config and inline React Native `StyleSheet` values.
 */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
} as const;

export type SpacingToken = keyof typeof spacing;
