import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // WeeAds identity: neon mint + deep forest ink on warm white.
        ink: '#0c110e',
        mint: {
          DEFAULT: '#2be4a0',
          soft: '#d9f9ec',
          strong: '#0ec27f',
        },
        deep: {
          DEFAULT: '#06382c',
          hover: '#0a4b3b',
        },
        lilac: {
          DEFAULT: '#b8b0f8',
          soft: '#eceafd',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'var(--font-inter)', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-up': 'fadeUp 0.6s ease-out forwards',
        'fade-in': 'fadeIn 0.4s ease-out forwards',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(12,17,14,0.05), 0 0 0 1px rgba(12,17,14,0.04)',
        'card-md': '0 6px 24px rgba(12,17,14,0.07), 0 0 0 1px rgba(12,17,14,0.04)',
        glow: '0 0 0 1px rgba(43,228,160,0.5), 0 8px 30px rgba(43,228,160,0.3)',
      },
      borderRadius: {
        control: '12px',
        card: '20px',
        panel: '24px',
      },
    },
  },
  plugins: [],
}

export default config
