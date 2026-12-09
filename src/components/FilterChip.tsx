import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { colors, radii, space, typography } from '../theme/tokens';

type Props = {
  label: string;
  active?: boolean;
  showDot?: boolean;
  trailingChevron?: boolean;
  onPress?: () => void;
};

export function FilterChip({
  label,
  active,
  showDot,
  trailingChevron,
  onPress,
}: Props) {
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: Boolean(active) }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        active ? styles.active : styles.inactive,
        pressed && !active && styles.pressedInactive,
      ]}>
      {showDot ? <View style={styles.dot} /> : null}
      <Text
        style={[
          typography.labelMd,
          active ? styles.activeText : styles.inactiveText,
        ]}>
        {label}
      </Text>
      {trailingChevron ? (
        <Feather
          name="chevron-down"
          size={16}
          color={active ? colors.onPrimary : colors.onSurfaceVariant}
        />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radii.pill,
    gap: 6,
  },
  active: {
    backgroundColor: colors.primary,
  },
  inactive: {
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressedInactive: {
    backgroundColor: colors.surfaceSecondary,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.success,
  },
  activeText: {
    color: colors.onPrimary,
  },
  inactiveText: {
    color: colors.onSurfaceVariant,
  },
});
