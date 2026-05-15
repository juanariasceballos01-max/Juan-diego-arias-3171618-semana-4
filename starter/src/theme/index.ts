export const theme = {
  colors: {
    primary: '#1B4F72',       // Deep navy blue
    primaryLight: '#2E86C1',  // Medium blue
    primaryDark: '#0D2B3E',   // Very dark blue
    accent: '#F39C12',        // Golden amber
    accentLight: '#F8C471',   // Light amber
    success: '#1E8449',       // Green
    warning: '#E67E22',       // Orange
    danger: '#C0392B',        // Red
    background: '#F4F6F9',    // Light grey-blue
    surface: '#FFFFFF',
    surfaceAlt: '#EAF0F6',
    textPrimary: '#1A252F',
    textSecondary: '#566573',
    textMuted: '#AEB6BF',
    border: '#D5D8DC',
    badge: '#E74C3C',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  radius: {
    sm: 6,
    md: 12,
    lg: 16,
    xl: 24,
    full: 9999,
  },
  fontSize: {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 17,
    xl: 20,
    xxl: 24,
    xxxl: 30,
  },
  fontWeight: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    extrabold: '800' as const,
  },
};
