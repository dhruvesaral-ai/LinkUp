/**
 * Vibelo — Soft Honey Design System
 * Consistent tokens across Discover, Creator Profile, Private Chat, and all screens.
 */

export const colors = {
  // Soft Honey palette
  primary: '#FFD66B',
  onPrimary: '#252525',
  primaryLight: '#FFF3D6',
  onPrimaryLight: '#252525',
  primaryDark: '#D4A536',
  onPrimaryDark: '#252525',
  surface: '#FFFCF7',
  onSurface: '#252525',
  surfaceCard: '#FFFFFF',
  onSurfaceCard: '#252525',
  surfaceSecondary: '#F3EFE8',
  onSurfaceSecondary: '#252525',
  onSurfaceVariant: '#756F68',
  muted: '#85817B',
  border: '#EAE5DD',
  success: '#36B37E',
  onSuccess: '#363636',
  error: '#E35D6A',
  onError: '#232323',
  verified: '#4285F4',
  white: '#FFFFFF',

  // Legacy aliases kept so non-redesigned screens stay cohesive until migrated
  paper: '#FFFCF7',
  paper2: '#F3EFE8',
  paper3: '#FFFFFF',
  ink: '#252525',
  ink2: '#756F68',
  rule: '#EAE5DD',
  brand: '#252525',
  brandDeep: '#D4A536',
  accent: '#FFD66B',
  accentDeep: '#D4A536',
  accent2: '#FFF3D6',
  pink: '#FFF3D6',
  slot: '#F3EFE8',
  accentInk: '#252525',
  focus: '#D4A536',
} as const;

export const radii = {
  sm: 8,
  default: 12,
  md: 16,
  lg: 20,
  xl: 24,
  pill: 9999,
  // Legacy aliases
  card: 20,
  photo: 24,
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  section: 24,
  pageMargin: 16,
} as const;

export const fontFamily = {
  regular: 'PlusJakartaSans-Regular',
  medium: 'PlusJakartaSans-Medium',
  semibold: 'PlusJakartaSans-SemiBold',
  bold: 'PlusJakartaSans-Bold',
} as const;

export const typography = {
  displayLg: {
    fontFamily: fontFamily.bold,
    fontSize: 32,
    lineHeight: 40,
    letterSpacing: -0.5,
  },
  headlineLg: {
    fontFamily: fontFamily.semibold,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.25,
  },
  headlineMd: {
    fontFamily: fontFamily.semibold,
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: -0.25,
  },
  titleLg: {
    fontFamily: fontFamily.semibold,
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.15,
  },
  titleMd: {
    fontFamily: fontFamily.semibold,
    fontSize: 18,
    lineHeight: 24,
    letterSpacing: -0.1,
  },
  bodyLg: {
    fontFamily: fontFamily.regular,
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: 0,
  },
  bodyMd: {
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0,
  },
  labelLg: {
    fontFamily: fontFamily.semibold,
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: 0,
  },
  labelMd: {
    fontFamily: fontFamily.semibold,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.1,
  },
  bodySm: {
    fontFamily: fontFamily.regular,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.1,
  },
  labelSm: {
    fontFamily: fontFamily.medium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.1,
  },
} as const;

export const type = {
  display: fontFamily.bold,
  body: fontFamily.regular,
} as const;

export const shadow = {
  card: {},
  press: {},
} as const;

export const motion = {
  stateChange: 120,
  surfaceEnter: 240,
  surfaceExit: 160,
  micro: 120,
  short: 240,
} as const;
