import type { Config } from 'tailwindcss';

const config: Partial<Config> = {
  theme: {
    extend: {
      colors: {
        background: { dark: '#0A0A1A', light: '#F5F5F7' },
        surface: { dark: '#1A1A2E', light: '#FFFFFF', glass: '#1A1A2E80' },
        'team-red': { primary: '#FF3B5C', glow: '#FF3B5C33', surface: '#FF3B5C1A' },
        'team-blue': { primary: '#3B82F6', glow: '#3B82F633', surface: '#3B82F61A' },
        card: { unrevealed: '#2A2A3E' },
        neutral: { primary: '#6B7280' },
        assassin: { primary: '#1F2937' },
        accent: '#A855F7',
        success: '#10B981',
        warning: '#F59E0B',
        error: '#EF4444',
        text: { primary: '#F9FAFB', secondary: '#9CA3AF', muted: '#4B5563' },
        border: '#374151',
      },
      fontFamily: {
        heading: ['SpaceGrotesk-Bold', 'Space Grotesk', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      borderRadius: {
        sm: '6px',
        md: '10px',
        lg: '16px',
        xl: '24px',
      },
      spacing: {
        xs: '4px',
        sm: '8px',
        md: '12px',
        lg: '16px',
        xl: '24px',
        '2xl': '32px',
        '3xl': '48px',
        '4xl': '64px',
      },
    },
  },
};

export default config;
