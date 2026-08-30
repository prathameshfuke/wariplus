/**
 * Ember Atelier radius scales.
 *
 * Source of truth: docs/design.md ("Radius and shadow guidance") — use
 * 4-8px radius for operational panels and 10-16px radius for friendly
 * consumer surfaces, and keep *one* radius family per app (don't mix them
 * within a single product surface).
 *
 * `operationalRadius` is for the dashboard (apps/dashboard) — a denser,
 * operational admin surface.
 * `consumerRadius` is for mobile (apps/mobile) — a friendlier, softer
 * consumer surface.
 */
export const operationalRadius = {
  sm: 4,
  md: 6,
  lg: 8,
} as const;

export const consumerRadius = {
  sm: 10,
  md: 12,
  lg: 16,
} as const;

export type OperationalRadiusToken = keyof typeof operationalRadius;
export type ConsumerRadiusToken = keyof typeof consumerRadius;
