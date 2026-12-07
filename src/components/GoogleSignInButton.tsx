import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radii, shadow, space, type } from '../theme/tokens';

type Props = {
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
};

export function GoogleSignInButton({ onPress, loading, disabled }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Continue with Google"
      accessibilityState={{ disabled: loading || disabled }}
      disabled={loading || disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        pressed && styles.pressed,
        (loading || disabled) && styles.disabled,
      ]}>
      <View style={styles.mark} accessibilityElementsHidden>
        <Text style={styles.markLetter}>G</Text>
      </View>
      {loading ? (
        <ActivityIndicator color={colors.ink} />
      ) : (
        <Text style={styles.label}>Continue with Google</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    backgroundColor: colors.paper3,
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: radii.pill,
    paddingHorizontal: space.lg,
    ...shadow.card,
  },
  pressed: {
    transform: [{ translateY: 2 }],
    ...shadow.press,
  },
  disabled: {
    opacity: 0.55,
  },
  mark: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.rule,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markLetter: {
    fontFamily: type.display,
    fontSize: 16,
    color: colors.ink,
  },
  label: {
    fontFamily: type.body,
    fontSize: 16,
    fontWeight: '700',
    color: colors.ink,
  },
});
