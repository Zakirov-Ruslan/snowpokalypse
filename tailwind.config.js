/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Comic Sans MS"', '"Segoe UI"', 'system-ui', 'sans-serif'],
        mono: ['"Cascadia Mono"', 'Consolas', 'monospace'],
      },
      colors: {
        holiday: {
          red: '#d62828',
          green: '#1b7f3b',
          gold: '#f4c430',
          night: '#0b1026',
          ice: '#e8f7ff',
        },
      },
      keyframes: {
        'santa-bob': {
          '0%, 100%': { transform: 'translateY(0) rotate(-4deg)' },
          '50%': { transform: 'translateY(-12px) rotate(4deg)' },
        },
        'bulb-blink': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.25' },
        },
        'button-shake': {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-4px) rotate(-1deg)' },
          '75%': { transform: 'translateX(4px) rotate(1deg)' },
        },
      },
      animation: {
        'santa-bob': 'santa-bob 1.4s ease-in-out infinite',
        'bulb-blink': 'bulb-blink 1s ease-in-out infinite',
        'button-shake': 'button-shake 0.25s ease-in-out',
      },
    },
  },
  plugins: [],
};
