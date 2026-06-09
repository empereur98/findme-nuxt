import type { Config } from 'tailwindcss'

export default {
  content: [
    './components/**/*.{js,vue,ts}',
    './layouts/**/*.vue',
    './pages/**/*.vue',
    './composables/**/*.{js,ts}',
    './stores/**/*.{js,ts}',
    './app.vue',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Montserrat', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        primary: {
          DEFAULT: '#0f172a',
          dark: '#020617',
          light: '#475569',
          container: '#f1f5f9',
        },
        secondary: {
          DEFAULT: '#64748b',
          container: '#f1f5f9',
        },
        background: {
          sand: '#f3f4f6',
        },
        tertiary: {
          DEFAULT: '#10b981',
          container: '#ecfdf5',
        },
        'on-tertiary': {
          DEFAULT: '#ffffff',
          container: '#047857',
        },
        error: {
          DEFAULT: '#ef4444',
          container: '#fee2e2',
        },
        'on-error': {
          container: '#991b1b',
        },
        emerald: {
          450: '#34d399',
        },
      },
    },
  },
  plugins: [],
} satisfies Config
