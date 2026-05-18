/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
        },
        dark: {
          800: '#1e293b',
          900: '#0f172a',
          950: '#080e1a',
        },
      },
      fontFamily: {
        display: ['Syne', 'Inter', 'sans-serif'],
        body: ['Plus Jakarta Sans', 'sans-serif'],
      },
      borderColor: {
        DEFAULT: 'rgba(255,255,255,0.07)',
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
};
