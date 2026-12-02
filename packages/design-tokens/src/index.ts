export const colors = {
  midnight: {
    950: '#060911',
    900: '#0B0F19', // Primary luxury background
    850: '#0E1422',
    800: '#12192A',
  },
  charcoal: {
    900: '#111726',
    800: '#172033', // Primary card surface
    700: '#1F2C46',
    600: '#2A3C5E',
  },
  gold: {
    50: '#FCF9EE',
    100: '#F7F0D4',
    200: '#EEDDA9',
    300: '#E6CA65',
    400: '#D4AF37', // Refined Champagne Gold
    500: '#C5A059',
    600: '#9B7826',
  },
  violet: {
    300: '#C4B5FD',
    400: '#A78BFA',
    500: '#8B5CF6', // Restrained AI indicator
    600: '#7C3AED',
  },
  status: {
    available: '#10B981',
    reserved: '#F59E0B',
    sold: '#EF4444',
    construction: '#3B82F6',
    verified: '#06B6D4',
  }
} as const;

export const typography = {
  fontFamily: {
    sans: ['Inter', 'Manrope', 'system-ui', 'sans-serif'],
    heading: ['Manrope', 'Inter', 'sans-serif'],
    mono: ['JetBrains Mono', 'monospace'],
  },
};
