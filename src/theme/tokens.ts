/**
 * Hallmark · scope: app screen · genre: playful · theme: Sticker (dealt 3/3) ·
 * sticker: sheet · signature: live friend radar on Discover · v2.0.0
 */
import { Platform } from 'react-native';

export const colors = {
  paper: '#F5F0E8',
  paper2: '#EDE6DA',
  paper3: '#FDFBF7',
  ink: '#1A1814',
  ink2: '#2E2A24',
  muted: '#6B6358',
  rule: '#E0D8CC',
  white: '#FEFDFB',
  accent: '#D92D6B',
  accentDeep: '#BF245C',
  accent2: '#B8E85A',
  slot: '#F5E8EE',
  accentInk: '#FEFDFB',
  focus: '#D92D6B',
} as const;

export const radii = {
  card: 18,
  photo: 22,
  pill: 999,
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const type = {
  display: Platform.select({
    ios: 'Arial Black',
    default: 'sans-serif-black',
  }),
  body: Platform.select({
    ios: 'System',
    default: 'sans-serif',
  }),
} as const;

export const shadow = {
  card: {
    shadowColor: colors.ink,
    shadowOffset: { width: 5, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 6,
  },
  press: {
    shadowColor: colors.ink,
    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
} as const;

export const motion = {
  micro: 150,
  short: 220,
} as const;