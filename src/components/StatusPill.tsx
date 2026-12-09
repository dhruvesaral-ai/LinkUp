import React from 'react';
import { StyleSheet, Text, View, type ViewStyle } from 'react-native';
import type { CreatorStatus } from '../data/mockCreators';
import { colors, radii, space, typography } from '../theme/tokens';

type Props = {
  status: CreatorStatus;
  label?: string;
  size?: 'sm' | 'md';
  style?: ViewStyle;
};

const statusConfig: Record<CreatorStatus, { dot: string; defaultLabel: string }> = {
  online: { dot: colors.success, defaultLabel: 'Online' },
  on_call: { dot: colors.primaryDark, defaultLabel: 'On call' },
  offline: { dot: colors.muted, defaultLabel: 'Offline' },
};

export function StatusPill({ status, label, size = 'sm', style }: Props) {
  const cfg = statusConfig[status];
  const isMd = size === 'md';

  return (
    <View style={[styles.base, isMd ? styles.md : styles.sm, style]}>
      <View style={[styles.dot, { backgroundColor: cfg.dot }]} />
      <Text style={[isMd ? typography.labelMd : typography.labelSm, styles.text]}>
        {label ?? cfg.defaultLabel}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sm: {
    paddingHorizontal: space.sm,
    paddingVertical: space.xs,
    gap: space.xs,
  },
  md: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  text: {
    color: colors.onSurface,
  },
});
