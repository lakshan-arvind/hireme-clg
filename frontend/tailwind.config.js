/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          dark:    '#07090F',
          darkAlt: '#080A16',
          card:    '#0A0C1C',
          violet:  '#7C3AED',
          indigo:  '#6366F1',
          cyan:    '#06B6D4',
          accent:  '#A78BFA',
        }
      },
      fontFamily: {
        sans:    ['Space Grotesk', 'Plus Jakarta Sans', 'sans-serif'],
        heading: ['Outfit', 'Space Grotesk', 'sans-serif'],
        mono:    ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'neon-sm':  '0 0 12px rgba(124,58,237,0.35)',
        'neon-md':  '0 0 24px rgba(124,58,237,0.4), 0 0 48px rgba(124,58,237,0.15)',
        'neon-lg':  '0 0 40px rgba(124,58,237,0.45), 0 0 80px rgba(124,58,237,0.2)',
        'card-dark':'0 4px 24px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.03)',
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
        'violet-glow': 'radial-gradient(ellipse at center, rgba(124,58,237,0.3) 0%, transparent 60%)',
        'neon-card-bg': 'linear-gradient(135deg, rgba(124,58,237,0.07) 0%, rgba(99,102,241,0.04) 100%)',
      },
    },
  },
  plugins: [],
}
