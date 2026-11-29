/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#F7F4EE',
        linen: '#FDFCF9',
        warmBorder: '#DDD6CA',
        forest: { 600: '#2B5B3E', 700: '#1E422C' },
        saffron: '#B45309',
        emerald: { 700: '#047857' },
        plum: { 700: '#6B21A8' },
        coral: '#B91C1C',
        charcoal: '#111827',
        slate: { 500: '#4B5563' },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Noto Sans Devanagari"', '"Noto Sans Tamil"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
