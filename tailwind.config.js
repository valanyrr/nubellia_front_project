/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#302725', rose: '#b66e72', blush: '#f4e6e2', cream: '#fbf7f3', muted: '#81736d', line: '#eaded8', sage: '#748578'
      },
      fontFamily: { sans: ['DM Sans', 'sans-serif'], display: ['Playfair Display', 'serif'] },
      boxShadow: { soft: '0 12px 40px rgba(65, 42, 36, 0.08)' }
    }
  },
  plugins: []
};
