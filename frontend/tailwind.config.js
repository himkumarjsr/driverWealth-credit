/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        grab: '#00B14F',
        'grab-dark': '#007A37',
        'grab-text': '#005C29',
        'grab-bg': '#E8F5EE',
      },
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      maxWidth: {
        driver: '430px',
      },
    },
  },
  plugins: [],
}
