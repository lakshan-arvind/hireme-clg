import contrastSafetyNet from './theme/contrastSafetyNet.js';

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ["./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // RGB brand palette — red, green and blue used in balance, amber as a warm highlight.
        brand: {
          dark:    '#07090F',
          darkAlt: '#0B0E17',
          card:    '#0E1220',
          red:     '#F43F5E',
          green:   '#10B981',
          blue:    '#3B82F6',
          amber:   '#F59E0B',
          ink:     '#0F172A',
        }
      },
      fontFamily: {
        sans:    ['var(--font-inter)', 'Inter', 'system-ui', 'sans-serif'],
        heading: ['var(--font-poppins)', 'Poppins', 'system-ui', 'sans-serif'],
        serif:   ['var(--font-lora)', 'Lora', 'Georgia', 'serif'],
        mono:    ['var(--font-mono)', 'JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'neon-sm':  '0 2px 10px rgba(15,23,42,0.12)',
        'neon-md':  '0 8px 24px rgba(15,23,42,0.14), 0 2px 6px rgba(15,23,42,0.08)',
        'neon-lg':  '0 18px 48px rgba(15,23,42,0.18), 0 4px 12px rgba(15,23,42,0.1)',
        'card-dark':'0 4px 24px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.03)',
        'soft':     '0 1px 2px rgba(15,23,42,0.04), 0 8px 24px -8px rgba(15,23,42,0.1)',
      },
      animation: {
        'float-y':    'floatY 6s ease-in-out infinite',
        'float-slow': 'floatY 9s ease-in-out infinite',
        'glow-pulse': 'glowPulse 3s ease-in-out infinite',
        'spin-slow':  'spin-slow 20s linear infinite',
        'gradient-shift': 'gradientShift 5s ease infinite',
        'fade-up':    'fadeUp 0.6s ease forwards',
        'shimmer':    'shimmerScan 2.5s linear infinite',
        'ticker':     'ticker 25s linear infinite',
      },
      keyframes: {
        floatY:        { '0%,100%': { transform:'translateY(0)' }, '50%': { transform:'translateY(-14px)' } },
        glowPulse:     { '0%,100%': { opacity:'.5', transform:'scale(1)' }, '50%': { opacity:'.9', transform:'scale(1.08)' } },
        'spin-slow':   { to: { transform:'rotate(360deg)' } },
        gradientShift: { '0%,100%': { backgroundPosition:'0% center' }, '50%': { backgroundPosition:'100% center' } },
        fadeUp:        { from: { opacity:'0', transform:'translateY(24px)' }, to: { opacity:'1', transform:'translateY(0)' } },
        shimmerScan:   { '0%': { backgroundPosition:'-200% 0' }, '100%': { backgroundPosition:'200% 0' } },
        ticker:        { '0%': { transform:'translateX(0)' }, '100%': { transform:'translateX(-50%)' } },
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(90deg, #F43F5E 0%, #F59E0B 33%, #10B981 66%, #3B82F6 100%)',
      },
    },
  },
  plugins: [contrastSafetyNet],
}
