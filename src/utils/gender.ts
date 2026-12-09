import { colors } from '../theme/tokens';
import { Gender } from '../types';

export type GenderCardFill = 'paper' | 'accent' | 'lime' | 'ink' | 'pink';

export type GenderHomeCardTheme = {
  fill: GenderCardFill;
  nameColor: string;
  bodyColor: string;
  subtleColor: string;
};

const LABELS: Record<Gender, string> = {
  woman: 'woman',
  man: 'man',
  'non-binary': 'non-binary',
  other: 'other',
  'prefer-not-to-say': 'prefer not to say',
};

export function genderLabel(gender: Gender): string {
  return LABELS[gender];
}

/** Nearby home card palette keyed to gender. */
export function genderHomeCardTheme(gender: Gender): GenderHomeCardTheme {
  switch (gender) {
    case 'woman':
      return {
        fill: 'pink',
        nameColor: colors.accentInk,
        bodyColor: colors.accentInk,
        subtleColor: colors.paper3,
      };
    case 'man':
      return {
        fill: 'lime',
        nameColor: colors.ink,
        bodyColor: colors.ink2,
        subtleColor: colors.ink2,
      };
    case 'non-binary':
    case 'other':
      return {
        fill: 'ink',
        nameColor: colors.accent2,
        bodyColor: colors.paper3,
        subtleColor: colors.accent2,
      };
    case 'prefer-not-to-say':
      return {
        fill: 'paper',
        nameColor: colors.ink,
        bodyColor: colors.ink2,
        subtleColor: colors.muted,
      };
    default: {
      const _exhaustive: never = gender;
      return _exhaustive;
    }
  }
}