/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef5ff',
          100: '#d9e8ff',
          500: '#1e5fbf',
          600: '#174d9c',
          700: '#123d7a',
          900: '#0a2347',
        },
        sev: {
          critical: '#7f1d1d',
          high: '#b91c1c',
          medium: '#b45309',
          low: '#1d4ed8',
          info: '#475569',
          closed: '#15803d',
        },
      },
    },
  },
  plugins: [],
};
