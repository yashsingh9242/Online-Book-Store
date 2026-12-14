/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FAF8F5',
        cream: '#F5EFE6',
        beige: '#EAE2D6',
        sand: '#D8CCBB',
        navy: {
          DEFAULT: '#14213D',
          dark: '#0E172B',
          light: '#24345A',
        },
        charcoal: '#22262E',
        slate: '#5C6470',
        terracotta: '#A44A3F',
        sage: '#3F6A58',
        amberwarm: '#B67B2E',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 2px 16px rgba(20, 33, 61, 0.05)',
        card: '0 8px 28px rgba(20, 33, 61, 0.07)',
      },
    },
  },
  plugins: [],
};
