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
          DEFAULT: '#004c46',
          container: '#00665e',
          fixed: '#a2f1e6',
          'fixed-dim': '#86d5ca',
        },
        secondary: {
          DEFAULT: '#615e58',
          container: '#e7e2da',
          fixed: '#e7e2da',
          'fixed-dim': '#cac6be',
        },
        tertiary: {
          DEFAULT: '#7b2600',
          container: '#9c3c13',
          fixed: '#ffdbcf',
          'fixed-dim': '#ffb59b',
        },
        surface: {
          DEFAULT: '#fcf9f8',
          dim: '#dcd9d9',
          bright: '#fcf9f8',
          container: '#f0eded',
          'container-lowest': '#ffffff',
          'container-low': '#f6f3f2',
          'container-high': '#eae7e7',
          'container-highest': '#e5e2e1',
          variant: '#e5e2e1',
          tint: '#0a6a62',
        },
        error: {
          DEFAULT: '#ba1a1a',
          container: '#ffdad6',
        },
        background: {
          DEFAULT: '#fcf9f8',
          sand: '#f3f4f6', // keeping old one just in case
        },
        outline: {
          DEFAULT: '#6f7977',
          variant: '#bec9c6',
        },
        'on-primary': {
          DEFAULT: '#ffffff',
          container: '#92e1d6',
          fixed: '#00201d',
          'fixed-variant': '#00504a',
        },
        'on-secondary': {
          DEFAULT: '#ffffff',
          container: '#67645e',
          fixed: '#1d1c17',
          'fixed-variant': '#494741',
        },
        'on-tertiary': {
          DEFAULT: '#ffffff',
          container: '#ffc6b2',
          fixed: '#380d00',
          'fixed-variant': '#812900',
        },
        'on-error': {
          DEFAULT: '#ffffff',
          container: '#93000a',
        },
        'on-surface': {
          DEFAULT: '#1c1b1b',
          variant: '#3e4947',
        },
        'inverse-surface': '#313030',
        'inverse-on-surface': '#f3f0ef',
        'inverse-primary': '#86d5ca',
        emerald: {
          450: '#34d399',
        },
      },
    },
  },
  plugins: [],
} satisfies Config
