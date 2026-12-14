/** @type {import('tailwindcss').Config} */
// Same theme the app used before (it was configured inline in index.html), now built locally.
export default {
  content: ['./index.html', './*.tsx', './components/**/*.tsx'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Figtree Variable"', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: '#8b5cf6', // violet-500
        secondary: '#34d399', // emerald-400
        accent: '#f472b6', // pink-400
        'base-100': '#ffffff', // white
        'base-200': '#f3f4f6', // gray-100
        'base-300': '#e5e7eb', // gray-200
        'text-primary': '#1f2937', // gray-800
        'text-secondary': '#6b7280', // gray-500
      },
      animation: {
        breathe: 'breathe 8s ease-in-out infinite',
        'fade-in': 'fadeIn 0.5s ease-in-out',
      },
      keyframes: {
        breathe: {
          '0%, 100%': { transform: 'scale(0.9)', opacity: '0.8' },
          '50%': { transform: 'scale(1)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: 0, transform: 'translateY(10px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
