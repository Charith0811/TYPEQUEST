import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    '../../packages/*/src/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Stitch "Cyber Arcade Typist" System Tokens
        surface: {
          DEFAULT: '#0F131D',
          dim: '#0F131D',
          bright: '#353944',
          'container-lowest': '#0A0E18',
          'container-low': '#171B26',
          container: '#1C1F2A',
          'container-high': '#262A35',
          'container-highest': '#313540',
        },
        'on-surface': '#DFE2F1',
        'on-surface-variant': '#C7C4D7',
        'inverse-surface': '#DFE2F1',
        'inverse-on-surface': '#2C303B',
        'outline-cyber': '#908FA0',
        'outline-variant': '#464554',
        'surface-tint': '#C0C1FF',

        primary: {
          DEFAULT: '#C0C1FF',
          container: '#8083FF',
          fixed: '#E1E0FF',
          'fixed-dim': '#C0C1FF',
          bevel: '#2F2EBE',
        },
        'on-primary': '#1000A9',
        'on-primary-container': '#0D0096',
        'inverse-primary': '#494BD6',

        secondary: {
          DEFAULT: '#4EDEA3',
          container: '#00A572',
          fixed: '#6FFBBE',
          'fixed-dim': '#4EDEA3',
          bevel: '#047857',
        },
        'on-secondary': '#003824',
        'on-secondary-container': '#00311F',

        tertiary: {
          DEFAULT: '#FFB95F',
          container: '#CA8100',
          fixed: '#FFDDB8',
          'fixed-dim': '#FFB95F',
          bevel: '#B45309',
        },
        'on-tertiary': '#472A00',
        'on-tertiary-container': '#3E2400',

        error: {
          DEFAULT: '#FFB4AB',
          container: '#93000A',
        },
        'on-error': '#690005',
        'on-error-container': '#FFDAD6',

        // Legacy / Brand Backwards Compatibility
        brand: {
          50: '#EEF2FF',
          100: '#E0E7FF',
          200: '#C7D2FE',
          300: '#A5B4FC',
          400: '#818CF8',
          500: '#6366F1',
          600: '#4F46E5',
          700: '#4338CA',
          800: '#3730A3',
          900: '#312E81',
        },
        quest: {
          purple: '#8B5CF6',
          blue: '#3B82F6',
          emerald: '#10B981',
          amber: '#F59E0B',
          red: '#EF4444',
          surface: '#151E2E',
          darkBg: '#0B0F19',
        },
      },
      fontFamily: {
        headline: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
        body: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        metric: ['Space Grotesk', 'monospace', 'sans-serif'],
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['Space Grotesk', 'JetBrains Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        'tactile-primary': '0 4px 0 #2F2EBE',
        'tactile-primary-active': '0 1px 0 #2F2EBE',
        'tactile-success': '0 4px 0 #047857',
        'tactile-success-active': '0 1px 0 #047857',
        'tactile-amber': '0 4px 0 #B45309',
        'tactile-amber-active': '0 1px 0 #B45309',
        'tactile-dark': '0 4px 0 #0A0E18',
        'tactile-dark-active': '0 1px 0 #0A0E18',
        'glow-primary': '0 0 25px rgba(128, 131, 255, 0.35)',
        'glow-secondary': '0 0 25px rgba(78, 222, 163, 0.35)',
        'glow-tertiary': '0 0 25px rgba(255, 185, 95, 0.35)',
      },
      spacing: {
        gutter: '1.5rem',
        'gutter-mobile': '1rem',
        margin: '2.5rem',
        'margin-mobile': '1.25rem',
        'space-xs': '0.25rem',
        'space-sm': '0.5rem',
        'space-md': '1rem',
        'space-lg': '1.5rem',
        'space-xl': '2.5rem',
      },
      animation: {
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-subtle': 'bounce 2s infinite',
        'spin-slow': 'spin 12s linear infinite',
      },
    },
  },
  plugins: [],
};

export default config;
