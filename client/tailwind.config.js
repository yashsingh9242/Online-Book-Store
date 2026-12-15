/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FAF7F2',
        cream: '#F3ECE1',
        beige: '#E6DDD0',
        sand: '#D3C5B2',
        navy: {
          DEFAULT: '#121E36',
          dark: '#0B1324',
          light: '#1F3154',
        },
        charcoal: '#1F242D',
        slate: '#5A6270',
        terracotta: '#9E3E33',
        sage: '#2F5D4B',
        amberwarm: '#B4792B',
        gold: '#C9A25D',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 2px 14px rgba(18, 30, 54, 0.05)',
        card: '0 10px 30px rgba(18, 30, 54, 0.08)',
        elevated: '0 20px 50px rgba(18, 30, 54, 0.14)',
        book: '-6px 10px 24px rgba(11, 19, 36, 0.22)',
      },
    },
  },
  plugins: [],
};
