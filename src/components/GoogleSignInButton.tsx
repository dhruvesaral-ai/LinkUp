import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { colors, radii, space, typography } from '../theme/tokens';

type Props = {
  onPress: () => void;
  loading?: boolean;
};

export function GoogleSignInButton({ onPress, loading }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Continue with Google"
      accessibilityState={{ disabled: loading }}
      disabled={loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        pressed && styles.pressed,
        loading && styles.disabled,
      ]}>
      {loading ? (
        <ActivityIndicator color={colors.onPrimary} />
      ) : (
        <>
          <FontAwesome name="google" size={18} color={colors.onPrimary} />
          <Text style={[typography.labelLg, styles.label]}>
            Continue with Google
          </Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    width: '100%',
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: colors.primary,
    borderRadius: radii.pill,
    paddingHorizontal: space.lg,
    paddingVertical: 12,
  },
  pressed: {
    backgroundColor: colors.primaryDark,
  },
  disabled: {
    opacity: 0.65,
  },
  label: {
    color: colors.onPrimary,
  },
});
