/**
 * Ember Atelier color system.
 *
 * Source of truth: docs/design.md ("Color system" section).
 *
 * Orange (ember/burnt) is the signature brand color and must stay rare and
 * meaningful — see design.md's "Orange usage ratios" (~65% neutral surfaces,
 * 25% ink/charcoal structure, 10% orange accents).
 *
 * `rust` is a dedicated error/destructive color. Per design.md's explicit
 * rule, errors must use a distinct red/rust tone rather than reusing the
 * brand orange (`ember`/`burnt`), so orange remains trustworthy and ownable.
 */
export const colors = {
  /** Signature brand color: primary CTA, active navigation, progress, focal highlights. */
  ember: '#F26A2E',
  /** Hover state, dark accent, selected borders, editorial emphasis. */
  burnt: '#C94C24',
  /** Soft selection backgrounds, callout panels, badges, low-intensity emphasis. */
  apricot: '#FFE3D1',
  /** Primary text, navigation, headings, high-contrast structure. */
  ink: '#1D252C',
  /** Secondary text and content hierarchy. */
  charcoal: '#454A4D',
  /** Supporting metadata, disabled labels, quiet annotations. */
  stone: '#8C8983',
  /** Main application background. */
  cream: '#FAF7F1',
  /** Elevated cards, sheets, dialogs, content surfaces. */
  paper: '#FFFDFC',
  /** Hairline borders, separators, layout rhythm. */
  clay: '#E6DED5',
  /** Positive confirmation, completed states, calm system feedback. */
  sage: '#7C9A88',
  /** Secondary information, neutral analytics, non-orange system states. */
  blueGray: '#6C8190',
  /**
   * Dedicated error/destructive color, distinct from `ember`/`burnt`.
   * Use for errors, destructive actions, and validation failures only.
   */
  rust: '#B3452C',
} as const;

export type ColorToken = keyof typeof colors;
