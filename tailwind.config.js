/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#f0f7ec',
          100: '#dcefd4',
          200: '#b9dfaa',
          300: '#8fc97a',
          400: '#6ab34e',
          500: '#4a9430',
          600: '#3d7826',
          700: '#2d5016',
          800: '#1e3a0e',
          900: '#142808',
        },
        sand: {
          50: '#faf8f5',
          100: '#f5f0e8',
          200: '#e8dfd3',
          300: '#d4c5b0',
          400: '#c1a07e',
          500: '#b8a08a',
        },
        amber: {
          DEFAULT: '#d4831a',
          light: '#f5a623',
        },
      },
      fontFamily: {
        display: ['DM Serif Display', 'Georgia', 'serif'],
        body: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease both',
        'slide-up': 'slideUp 0.6s ease both',
        'scale-in': 'scaleIn 0.3s ease both',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(24px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          from: { opacity: '0', transform: 'scale(0.95)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
      },
    },
  },
  plugins: [],
};
