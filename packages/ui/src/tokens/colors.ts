export const colors = {
  background: { dark: '#0A0A1A', light: '#F5F5F7' },
  surface: { dark: '#1A1A2E', light: '#FFFFFF', glass: '#1A1A2E80' },
  teamRed: { primary: '#FF3B5C', glow: '#FF3B5C33', surface: '#FF3B5C1A' },
  teamBlue: { primary: '#3B82F6', glow: '#3B82F633', surface: '#3B82F61A' },
  card: { unrevealed: '#2A2A3E' },
  neutral: { primary: '#6B7280' },
  assassin: { primary: '#1F2937' },
  accent: '#A855F7',
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  text: { primary: '#F9FAFB', secondary: '#9CA3AF', muted: '#4B5563' },
  border: '#374151',
} as const;

export type Colors = typeof colors;
