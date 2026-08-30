import { Image, StyleSheet } from 'react-native';

/**
 * WariPlus brand mark — the real "वारी+" logo lockup (Devanagari wordmark
 * with an ember flag detail and an ember "+"), shared with the dashboard
 * via the same source file (apps/dashboard/public/logo.png).
 *
 * design.md's implementation checklist requires "the brand mark and
 * wordmark are visible in the primary product shell" — this component is
 * that mark for the mobile app. The source PNG is a square canvas (logo
 * art centered on its own cream background, not transparent), so it's
 * rendered with `resizeMode="contain"` at a 1:1 aspect ratio — this reads
 * as a proper logo lockup with breathing room rather than a cropped icon,
 * and its cream background blends into the app's own cream/paper surfaces.
 */
interface BrandMarkProps {
  /** Height in dp; width scales to match the logo's square source canvas. */
  size?: number;
}

export function BrandMark({ size = 40 }: BrandMarkProps) {
  return (
    <Image
      source={require('../../assets/logo.png')}
      style={[styles.mark, { width: size, height: size }]}
      resizeMode="contain"
      accessibilityLabel="WariPlus"
    />
  );
}

const styles = StyleSheet.create({
  mark: {
    aspectRatio: 1,
  },
});
