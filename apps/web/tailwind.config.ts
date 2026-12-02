import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/features/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          900: '#0D3525',
          800: '#11523A',
          700: '#176B4D', // Primary forest green
          600: '#1E8762',
          500: '#26A376',
          100: '#D5EFE3',
          50: '#EBF5F0',  // Soft green tint
        },
        ivory: {
          50: '#FFFFFF',  // Warm white background
          100: '#FAF9F6', // Soft ivory sections
          200: '#F4F2EC', // Subtle card surface
          300: '#EAE6DC',
        },
        charcoal: {
          900: '#17231D', // Dark readable text
          800: '#2A3B32',
          700: '#3D5247',
          600: '#526058', // Secondary muted text
          400: '#8A9990',
        },
        border: {
          subtle: '#E5E9E5', // Subtle borders
          medium: '#D2D9D3',
        },
        warm: {
          gold: '#C28E2A',
          goldLight: '#FAF3E7',
          amber: '#B45309',
        }
      },
      fontFamily: {
        serif: ['Cormorant Garamond', 'Playfair Display', 'Georgia', 'serif'],
        sans: ['Inter', 'Manrope', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'soft': '0 2px 8px -2px rgba(23, 35, 29, 0.06), 0 1px 4px -1px rgba(23, 35, 29, 0.04)',
        'medium': '0 8px 24px -4px rgba(23, 35, 29, 0.08), 0 4px 8px -2px rgba(23, 35, 29, 0.03)',
        'elevated': '0 16px 36px -6px rgba(23, 35, 29, 0.12), 0 6px 12px -3px rgba(23, 35, 29, 0.04)',
      }
    },
  },
  plugins: [],
}
export default config
