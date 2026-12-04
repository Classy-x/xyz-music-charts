import type { DefaultTheme } from 'styled-components';

const sharedTokens = {
  radii: {
    sm: '6px',
    md: '10px',
    lg: '14px',
    xl: '20px',
    full: '9999px',
  },
  breakpoints: {
    sm: '540px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
  },
};

export const darkTheme: DefaultTheme = {
  name: 'dark',
  ...sharedTokens,
  colors: {
    background: '#0A0C10',
    surface: '#12161F',
    surfaceElevated: '#181D29',
    surfaceHover: '#1F2636',
    border: 'rgba(255, 255, 255, 0.08)',
    borderStrong: 'rgba(255, 255, 255, 0.16)',
    textPrimary: '#F8FAFC',
    textSecondary: '#CBD5E1',
    textMuted: '#94A3B8',
    accent: '#FA2D48',
    accentHover: '#FF4560',
    accentSubtle: 'rgba(250, 45, 72, 0.14)',
    secondaryAccent: '#8B5CF6',
    success: '#10B981',
    danger: '#EF4444',
    dangerSubtle: 'rgba(239, 68, 68, 0.14)',
    badgeBackground: 'rgba(10, 12, 16, 0.78)',
  },
  shadows: {
    card: '0 4px 16px rgba(0, 0, 0, 0.28)',
    cardHover: '0 14px 30px rgba(0, 0, 0, 0.48)',
    modal: '0 24px 64px rgba(0, 0, 0, 0.65)',
    player: '0 -8px 32px rgba(0, 0, 0, 0.45)',
  },
};

export const lightTheme: DefaultTheme = {
  name: 'light',
  ...sharedTokens,
  colors: {
    background: '#F8FAFC',
    surface: '#FFFFFF',
    surfaceElevated: '#F1F5F9',
    surfaceHover: '#E2E8F0',
    border: 'rgba(15, 23, 42, 0.08)',
    borderStrong: 'rgba(15, 23, 42, 0.18)',
    textPrimary: '#0F172A',
    textSecondary: '#334155',
    textMuted: '#64748B',
    accent: '#E11D48',
    accentHover: '#BE123C',
    accentSubtle: 'rgba(225, 29, 72, 0.1)',
    secondaryAccent: '#7C3AED',
    success: '#059669',
    danger: '#DC2626',
    dangerSubtle: 'rgba(220, 38, 38, 0.1)',
    badgeBackground: 'rgba(15, 23, 42, 0.82)',
  },
  shadows: {
    card: '0 2px 10px rgba(15, 23, 42, 0.06)',
    cardHover: '0 12px 28px rgba(15, 23, 42, 0.12)',
    modal: '0 24px 64px rgba(15, 23, 42, 0.24)',
    player: '0 -6px 24px rgba(15, 23, 42, 0.1)',
  },
};
