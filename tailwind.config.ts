import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          900: '#0e0e12',
          800: '#1a1a1e',
          700: '#26262c',
          600: '#3a3a42',
          500: '#5a5a64',
          400: '#8a8a94',
          300: '#b8b8c0',
          200: '#d8d8e0',
          100: '#e8e8ec',
        },
        accent: {
          collab: '#f5c542',    // warm yellow — Collab Room
          break: '#7fc88a',     // green — Break Room
          urgent: '#ff7a6b',    // red — urgent events
          info: '#5fa8ff',      // blue — info
          good: '#4dd388',      // green — success
        },
      },
      fontFamily: {
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
    },
  },
  plugins: [],
} satisfies Config
