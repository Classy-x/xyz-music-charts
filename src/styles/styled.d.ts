import 'styled-components';

declare module 'styled-components' {
  export interface DefaultTheme {
    name: 'dark' | 'light';
    colors: {
      background: string;
      surface: string;
      surfaceElevated: string;
      surfaceHover: string;
      border: string;
      borderStrong: string;
      textPrimary: string;
      textSecondary: string;
      textMuted: string;
      accent: string;
      accentHover: string;
      accentSubtle: string;
      secondaryAccent: string;
      success: string;
      danger: string;
      dangerSubtle: string;
      badgeBackground: string;
    };
    radii: {
      sm: string;
      md: string;
      lg: string;
      xl: string;
      full: string;
    };
    shadows: {
      card: string;
      cardHover: string;
      modal: string;
      player: string;
    };
    breakpoints: {
      sm: string;
      md: string;
      lg: string;
      xl: string;
    };
  }
}
