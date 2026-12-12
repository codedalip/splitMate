/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#F0F6FE',
          100: '#E0EDFD',
          200: '#BADBFB',
          300: '#7EBDF7',
          400: '#3D86F5',
          500: '#1E6EF3', // Exact electric blue matched from screenshot (#1E6EF3)
          600: '#155cbf', // Deep cobalt blue (#155cbf)
          700: '#0E3E85',
          800: '#0B3068',
          900: '#08234D',
          950: '#051531',
        },
        deep: {
          950: '#000000', // Pure pitch black (exact from screenshot)
          900: '#080808', // Deep obsidian surface
          850: '#0c0f16', // Card surface
          800: '#121A2C', // Secondary surface
          700: '#1C2740', // Elevated card
          border: 'rgba(255, 255, 255, 0.08)',
          borderBlue: 'rgba(30, 110, 243, 0.35)',
        },
        accent: {
          blue: '#1E6EF3',
          deepBlue: '#155cbf',
          tickGrey: '#6a7681',
        },
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'soft-sm': '0 1px 3px rgba(0, 0, 0, 0.05), 0 1px 2px rgba(0, 0, 0, 0.03)',
        'soft': '0 4px 12px -2px rgba(0, 0, 0, 0.06), 0 2px 6px -1px rgba(0, 0, 0, 0.03)',
        'soft-lg': '0 10px 25px -3px rgba(0, 0, 0, 0.08), 0 4px 10px -2px rgba(0, 0, 0, 0.04)',
        'soft-xl': '0 20px 35px -5px rgba(0, 0, 0, 0.1), 0 10px 15px -5px rgba(0, 0, 0, 0.04)',
        'glow-blue': '0 0 30px -5px rgba(30, 110, 243, 0.5)',
        'glow-blue-lg': '0 0 60px -10px rgba(30, 110, 243, 0.65)',
        'glow-blue-intense': '0 0 80px -5px rgba(30, 110, 243, 0.75)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
    },
  },
  plugins: [],
};
