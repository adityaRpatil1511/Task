/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f5f3ff',
          100: '#edd8ff',
          200: '#ddbaff',
          300: '#c58eff',
          400: '#ab5cff',
          500: '#9333ea', // Purple-600
          600: '#7c1ae1',
          700: '#6810c6',
          800: '#570ea5',
          900: '#480f85',
        },
        slate: {
          950: '#0b0f19', // Sleeker premium dark mode background
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
