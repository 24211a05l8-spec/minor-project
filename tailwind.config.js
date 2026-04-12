/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // AntiGravity core palette
        ag: {
          void:     '#080c10',
          deep:     '#0a0f1a',
          panel:    '#0d1525',
          mint:     '#00ffb3',
          amber:    '#ffaa00',
          red:      '#ff3b6b',
        },
        // Legacy brand compatibility
        brand: {
          red:        'var(--color-brand-red)',
          'red-dark': 'var(--color-brand-red-dark)',
          blue:       'var(--color-brand-blue)',
          'blue-dark':'var(--color-brand-blue-dark)',
          sky:        'var(--color-brand-sky)',
        },
        'dark-header': 'var(--color-dark-header)',
        success:  'var(--color-success)',
        warning:  'var(--color-warning)',
        info:     'var(--color-info)',
      },
      fontFamily: {
        display: ['"Orbitron"', '"Space Grotesk"', 'sans-serif'],
        'space-grotesk': ['"Space Grotesk"', 'sans-serif'],
        inter:   ['"Inter"', 'sans-serif'],
        mono:    ['"DM Mono"', '"Courier New"', 'monospace'],
      },
      borderRadius: {
        '3xl': '1.5rem',
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      boxShadow: {
        'neon-mint':   '0 0 20px rgba(0,255,179,0.3), 0 0 40px rgba(0,255,179,0.1)',
        'neon-sm':     '0 0 10px rgba(0,255,179,0.2)',
        'float':       '0 8px 32px rgba(0,0,0,0.6), 0 0 1px rgba(0,255,179,0.3)',
        'card-ag':     '0 4px 24px rgba(0,0,0,0.5)',
      },
      animation: {
        'levitate':    'levitate 3s ease-in-out infinite alternate',
        'pulse-dot':   'pulse-dot 2s ease-in-out infinite',
        'fade-in-up':  'fadeInUp 0.4s ease-out forwards',
        'ecg-draw':    'ecg-draw 2s ease-out forwards',
        'neon-flicker':'neon-flicker 8s ease-in-out infinite',
        'spin-slow':   'spin-slow 3s linear infinite',
        'junction':    'junction-pulse 1.5s ease-out infinite',
      },
      keyframes: {
        levitate: {
          '0%':   { transform: 'translateY(0px)' },
          '100%': { transform: 'translateY(-6px)' },
        },
        'pulse-dot': {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '0.5' },
        },
      },
    },
  },
  plugins: [],
}
