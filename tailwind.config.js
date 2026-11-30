/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        police: {
          50: '#f0f5fa',
          100: '#e1ecf5',
          200: '#c5d9ec',
          300: '#99bcde',
          400: '#679bcd',
          500: '#437dbb',
          600: '#3163a3',
          700: '#284f84',
          800: '#23426d',
          900: '#0f172a', // Deep midnight navy
          950: '#070d1e', // Darkest precinct navy
        },
        navy: {
          800: '#111c38',
          850: '#0d152c',
          900: '#0a0f20',
          950: '#050813',
        },
        accent: {
          teal: '#0ea5e9',
          cyan: '#06b6d4',
          emerald: '#10b981',
          amber: '#f59e0b',
          crimson: '#ef4444',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px -1px rgba(0, 0, 0, 0.05)',
        'card-hover': '0 10px 25px -5px rgba(15, 23, 42, 0.08), 0 8px 10px -6px rgba(15, 23, 42, 0.04)',
        'glow-teal': '0 0 20px -5px rgba(14, 165, 233, 0.3)',
      }
    },
  },
  plugins: [],
}

