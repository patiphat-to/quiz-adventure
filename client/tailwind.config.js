/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      keyframes: {
        'swim-right': {
          '0%, 100%': { transform: 'translateX(0) scaleX(1)' },
          '49%': { transform: 'translateX(60px) scaleX(1)' },
          '50%': { transform: 'translateX(60px) scaleX(-1)' },
          '99%': { transform: 'translateX(0) scaleX(-1)' },
        },
        bob: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        reel: {
          '0%': { transform: 'translateY(0) scale(1)', opacity: '1' },
          '60%': { transform: 'translateY(-40px) scale(1.1)', opacity: '1' },
          '100%': { transform: 'translateY(-160px) scale(0.5)', opacity: '0' },
        },
        ripple: {
          '0%': { transform: 'scale(0.6)', opacity: '0.6' },
          '100%': { transform: 'scale(2.2)', opacity: '0' },
        },
      },
      animation: {
        'swim-slow': 'swim-right 14s ease-in-out infinite',
        'swim-medium': 'swim-right 8s ease-in-out infinite',
        'swim-fast': 'swim-right 4s ease-in-out infinite',
        bob: 'bob 2s ease-in-out infinite',
        reel: 'reel 1s ease-in forwards',
        ripple: 'ripple 1.2s ease-out infinite',
      },
    },
  },
  plugins: [],
};
