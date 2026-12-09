import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = {
  message?: string;
  onRetry?: () => void;
};

/** Compact banner shown on screens with cached content while offline. */
export function OfflineBanner({
  message = 'Offline · Showing cached content',
  onRetry,
}: Props) {
  return (
    <View style={styles.banner} accessibilityRole="text">
      <View style={styles.left}>
        <MaterialIcons
          name="wifi-off"
          size={18}
          color={colors.onSurfaceSecondary}
        />
        <Text style={[typography.labelSm, styles.text]}>{message}</Text>
      </View>
      {onRetry ? (
        <Pressable accessibilityRole="button" onPress={onRetry} hitSlop={8}>
          <Text style={[typography.labelSm, styles.retry]}>Retry</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  left: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  text: {
    color: colors.onSurfaceSecondary,
  },
  retry: {
    color: colors.onSurface,
    textDecorationLine: 'underline',
  },
});
