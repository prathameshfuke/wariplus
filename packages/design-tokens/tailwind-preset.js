// Keep in sync with src/colors.ts, src/typography.ts, and src/radius.ts —
// this file must stay dependency-free for Tailwind's config loader (which
// does a plain `require()` and cannot resolve/transpile TypeScript). The
// dashboard's other @wariplus/* packages are consumed as raw TS via Next's
// `transpilePackages`, but Tailwind's own config resolution runs outside
// that pipeline, so the token values are duplicated here as plain JS
// literals rather than imported.
//
// If you change a value in src/colors.ts, src/typography.ts, or
// src/radius.ts, update the matching value below in the same commit.

/** @type {import('tailwindcss').Config} */
module.exports = {
  theme: {
    extend: {
      colors: {
        ember: '#F26A2E',
        burnt: '#C94C24',
        apricot: '#FFE3D1',
        ink: '#1D252C',
        charcoal: '#454A4D',
        stone: '#8C8983',
        cream: '#FAF7F1',
        paper: '#FFFDFC',
        clay: '#E6DED5',
        sage: '#7C9A88',
        blueGray: '#6C8190',
        rust: '#B3452C',
      },
      fontFamily: {
        display: ['DM Serif Display', 'Fraunces', 'Newsreader', 'serif'],
        product: ['Manrope', 'Plus Jakarta Sans', 'Avenir Next', 'sans-serif'],
        mono: ['DM Mono', 'IBM Plex Mono', 'monospace'],
      },
      // Operational radius scale (docs/design.md: 4-8px for operational
      // panels — the dashboard is an operational/admin surface). Mobile
      // uses the separate, larger consumerRadius scale from src/radius.ts.
      borderRadius: {
        sm: '4px',
        md: '6px',
        lg: '8px',
      },
      boxShadow: {
        soft: '0 16px 40px rgba(37, 28, 22, 0.08)',
      },
    },
  },
  plugins: [],
};
