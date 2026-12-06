/**
 * Hallmark · scope: app screen · genre: playful · theme: Sticker (by request) ·
 * sticker: sheet · signature: three-step onboarding sticker · v2.0.0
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
  /** Vibelo brand maroon */
  brand: '#600018',
  brandDeep: '#4A0012',
  accent: '#600018',
  accentDeep: '#4A0012',
  accent2: '#B8E85A',
  /** Nearby card background for women */
  pink: '#D92D6B',
  slot: '#F5E8EC',
  accentInk: '#FEFDFB',
  focus: '#600018',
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