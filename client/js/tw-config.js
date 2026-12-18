// Shared Tailwind (Play CDN) config, loaded on every page right after the
// Tailwind script. One file = one source of truth for Suminagashi design tokens.
tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Suminagashi Indigo Ink scale (maps cleanly across all existing brand-* classes)
        brand: {
          50: '#F2F5FA',
          100: '#E3E9F3',
          200: '#CBD5E5',
          300: '#A6B6CE',
          400: '#6E85A8',
          500: '#355078',
          600: '#1E2D4A',
          700: '#0A1A33',
          800: '#071428',
          900: '#050E1D',
          950: '#030812',
        },
        // Washi Paper & Mist neutral scale
        washi: {
          50: '#FAF9F6',
          100: '#F6F7F9',
          200: '#F2F1EC',
          300: '#E5E7EC',
          400: '#DDE2E8',
          500: '#AEB6C2',
          600: '#606D80',
          700: '#354358',
          800: '#1E2D4A',
          900: '#0A1A33',
        },
        // Nocturnal Indigo dark surfaces
        ink: {
          950: '#060D1A',
          900: '#0A1526',
          800: '#0F1E36',
          700: '#172A47',
          600: '#243B5E',
        },
      },
      fontFamily: {
        display: ['"Jost"', 'system-ui', 'sans-serif'],
        body: ['"Source Sans 3"', 'system-ui', 'sans-serif'],
        sans: ['"Source Sans 3"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
};
