import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type ViewStyle,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { colors, radii, space, typography } from '../theme/tokens';

export type SoftButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'text'
  | 'destructive';

type Props = {
  label: string;
  icon?: string;
  variant?: SoftButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  selected?: boolean;
  onPress?: () => void;
  style?: ViewStyle;
};

/** Rounded Soft Honey button preserving its dimensions across loading, disabled, selected, and pressed states. */
export function SoftButton({
  label,
  icon,
  variant = 'primary',
  loading = false,
  disabled = false,
  selected = false,
  onPress,
  style,
}: Props) {
  const inactive = disabled || loading;

  const containerStyle = (() => {
    if (disabled) return styles.disabled;
    switch (variant) {
      case 'primary':
        return selected ? styles.primaryPressed : styles.primary;
      case 'secondary':
        return selected ? styles.secondarySelected : styles.secondary;
      case 'outline':
        return selected ? styles.secondarySelected : styles.outline;
      case 'destructive':
        return styles.destructive;
      case 'text':
        return styles.text;
    }
  })();

  const pressedStyle = (() => {
    if (inactive) return undefined;
    switch (variant) {
      case 'primary':
        return styles.primaryPressed;
      case 'destructive':
        return styles.pressedFade;
      case 'text':
        return styles.secondaryPressed;
      default:
        return styles.secondaryPressed;
    }
  })();

  const labelColor = (() => {
    if (disabled) return colors.onSurfaceSecondary;
    if (variant === 'destructive') return colors.onError;
    if (variant === 'primary') return colors.onPrimary;
    return colors.onSurface;
  })();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: inactive, busy: loading, selected }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        containerStyle,
        pressed && pressedStyle,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator size="small" color={labelColor} />
      ) : icon ? (
        <Feather name={icon} size={20} color={labelColor} />
      ) : null}
      <Text style={[typography.labelLg, { color: labelColor }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    paddingHorizontal: space.md,
    paddingVertical: 12,
    borderRadius: radii.pill,
  },
  primary: {
    backgroundColor: colors.primary,
  },
  primaryPressed: {
    backgroundColor: colors.primaryDark,
  },
  secondary: {
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  secondarySelected: {
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  outline: {
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  text: {
    backgroundColor: 'transparent',
  },
  destructive: {
    backgroundColor: colors.error,
  },
  disabled: {
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  secondaryPressed: {
    backgroundColor: colors.surfaceSecondary,
  },
  pressedFade: {
    opacity: 0.86,
  },
});
