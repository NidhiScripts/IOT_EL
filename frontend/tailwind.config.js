/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Brand palette
        brand: {
          blue:  '#00d4ff',
          green: '#00ff88',
          red:   '#ff4757',
          amber: '#ffa502',
          purple:'#a855f7',
        },
        dark: {
          900: '#020c18',
          800: '#061220',
          700: '#0a1a2e',
          600: '#0d2240',
          500: '#112850',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        glow:       '0 0 20px rgba(0, 212, 255, 0.3)',
        'glow-green':'0 0 20px rgba(0, 255, 136, 0.3)',
        'glow-red':  '0 0 20px rgba(255, 71, 87, 0.5)',
        glass:      '0 8px 32px rgba(0, 0, 0, 0.4)',
      },
      animation: {
        pulse2: 'pulse 1.5s cubic-bezier(0.4,0,0.6,1) infinite',
        'blink-red': 'blinkRed 0.8s ease-in-out infinite',
        'slide-in': 'slideIn 0.4s ease-out',
        'fade-in':  'fadeIn 0.3s ease-out',
      },
      keyframes: {
        blinkRed: {
          '0%,100%': { backgroundColor: 'rgba(255,71,87,0.15)', boxShadow: '0 0 30px rgba(255,71,87,0.6)' },
          '50%':     { backgroundColor: 'rgba(255,71,87,0.35)', boxShadow: '0 0 60px rgba(255,71,87,0.9)' },
        },
        slideIn: {
          from: { transform: 'translateX(100%)', opacity: '0' },
          to:   { transform: 'translateX(0)',    opacity: '1' },
        },
        fadeIn: {
          from: { opacity: '0', transform: 'translateY(-8px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
