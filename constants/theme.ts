import { DefaultTheme, type Theme } from '@react-navigation/native';
import { Platform } from 'react-native';

export const palette = {
  primary: '#1F8F5F',
  primaryDark: '#156845',
  primarySoft: '#E6F4EC',
  accent: '#F4B942',
  background: '#F4F7F5',
  surface: '#FFFFFF',
  surfaceAlt: '#EEF5F0',
  border: '#D7E3DB',
  text: '#112217',
  textMuted: '#66776B',
  success: '#2FA56F',
  warning: '#E69B00',
  danger: '#D45757',
  shadow: 'rgba(16, 34, 23, 0.12)',
  overlay: 'rgba(17, 34, 23, 0.45)',
  chatMine: '#DDF7E7',
  chatOther: '#FFFFFF',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const radius = {
  sm: 12,
  md: 18,
  lg: 24,
  pill: 999,
};

export const typography = {
  hero: 34,
  title: 26,
  heading: 20,
  subheading: 16,
  body: 15,
  caption: 13,
  micro: 11,
};

export const fontFamilies = Platform.select({
  ios: {
    heading: 'Avenir Next',
    body: 'System',
  },
  android: {
    heading: 'sans-serif-medium',
    body: 'sans-serif',
  },
  default: {
    heading: 'System',
    body: 'System',
  },
});

export const shadows = {
  card: {
    shadowColor: '#102217',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 5,
  },
  floating: {
    shadowColor: '#102217',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 18,
    elevation: 10,
  },
};

export const navigationTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: palette.primary,
    background: palette.background,
    card: palette.surface,
    text: palette.text,
    border: palette.border,
    notification: palette.accent,
  },
};
