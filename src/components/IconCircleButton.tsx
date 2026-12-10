import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { colors, radii } from '../theme/tokens';

type Props = {
  icon: string;
  accessibilityLabel: string;
  onPress?: () => void;
  showDot?: boolean;
  bordered?: boolean;
  size?: number;
  iconSize?: number;
  accessibilityExpanded?: boolean;
  disabled?: boolean;
};

export function IconCircleButton({
  icon,
  accessibilityLabel,
  onPress,
  showDot,
  bordered = true,
  size = 40,
  iconSize = 20,
  accessibilityExpanded,
  disabled = false,
}: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ expanded: accessibilityExpanded, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        { width: size, height: size },
        bordered && styles.bordered,
        disabled && styles.disabled,
        pressed && styles.pressed,
      ]}>
      <Feather name={icon} size={iconSize} color={colors.onSurface} />
      {showDot ? <View style={styles.dot} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceCard,
  },
  disabled: { opacity: 0.45 },
  bordered: {
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: {
    backgroundColor: colors.surfaceSecondary,
  },
  dot: {
    position: 'absolute',
    top: 8,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primaryDark,
  },
});
