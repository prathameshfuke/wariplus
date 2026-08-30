/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [require('@wariplus/design-tokens/tailwind-preset')],
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      // TODO: remove legacy palette below once components are migrated to design tokens (see WS-1)
      colors: {
        primary: {
          DEFAULT: '#fa520f',
          deep: '#cc3a05',
        },
        sunshine: {
          300: '#ffd06a',
          500: '#ffb83e',
          700: '#ffa110',
          800: '#ff8105',
          900: '#ff8a00',
        },
        yellow: {
          saturated: '#ffd900',
        },
        cream: {
          DEFAULT: '#fff8e0',
          light: '#fffaeb',
          deeper: '#fff0c2',
        },
        beige: {
          deep: '#e6d5a8',
        },
        ink: {
          DEFAULT: '#1f1f1f',
          tint: '#3d3d3d',
        },
        charcoal: '#2c2c2c',
        slate: {
          text: '#4a4a4a',
        },
        steel: '#6a6a6a',
        stone: {
          wari: '#8a8a8a',
        },
        muted: '#a8a8a8',
        hairline: {
          DEFAULT: '#e5e5e5',
          soft: '#ededed',
          strong: '#c7c7c7',
        },
        canvas: '#ffffff',
        surface: {
          DEFAULT: '#fafafa',
          cream: '#fff8e0',
          'cream-soft': '#fffaeb',
          code: '#1c1c1e',
        },
        status: {
          safe: '#16a34a',
          warning: '#ffa110',
          danger: '#dc2626',
        }
      },
      // NOTE: 'sm'/'md'/'lg' intentionally omitted here — they now come from
      // the @wariplus/design-tokens preset's operationalRadius scale above.
      // 'xs'/'xl'/'xxl' are kept for existing components that still use them.
      borderRadius: {
        'xs': '4px',
        'xl': '16px',
        'xxl': '20px',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['"PP Editorial Old"', 'Georgia', 'serif'],
        // NOTE: 'mono' intentionally omitted here — it now comes from the
        // @wariplus/design-tokens preset (DM Mono / IBM Plex Mono).
      },
      backgroundImage: {
        'sunset-stripe': 'linear-gradient(90deg, #fa520f 0%, #ff8105 30%, #ffa110 60%, #ffd900 85%, #fff8e0 100%)',
        'sunset-glow': 'radial-gradient(ellipse at top, rgba(250,82,15,0.15) 0%, rgba(255,184,62,0.05) 50%, transparent 80%)',
      }
    },
  },
  plugins: [],
}
