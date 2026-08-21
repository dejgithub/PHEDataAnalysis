/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
    './charts/**/*.{js,jsx}',
    './hooks/**/*.{js,jsx}',
    './context/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f9f4', 100: '#dcf0e4', 200: '#bbe0cc', 300: '#8ec9aa',
          400: '#5cab83', 500: '#3a8e66', 600: '#2a7252', 700: '#235b43',
          800: '#1e4837', 900: '#1a3b2e', 950: '#0c211a',
        },
      },
      boxShadow: {
        card: '0 1px 3px rgba(16,24,40,.08), 0 1px 2px rgba(16,24,40,.04)',
      },
    },
  },
  plugins: [],
};
