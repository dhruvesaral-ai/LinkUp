import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconCircleButton } from './IconCircleButton';
import { colors, radii, space, typography } from '../theme/tokens';

type StepHeaderProps = {
  step: number;
  total?: number;
  onBack?: () => void;
};

export function OnboardingStepHeader({
  step,
  total = 5,
  onBack,
}: StepHeaderProps) {
  return (
    <View style={styles.header}>
      <IconCircleButton
        icon="arrow-left"
        accessibilityLabel="Back"
        onPress={onBack}
      />

      <View
        style={styles.track}
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 1, max: total, now: step }}>
        {Array.from({ length: total }, (_, index) => (
          <View
            key={`step-${index}`}
            style={[
              styles.segment,
              index < step ? styles.segmentActive : styles.segmentInactive,
            ]}
          />
        ))}
      </View>

      <Text style={[typography.labelSm, styles.counter]}>
        {step}/{total}
      </Text>
    </View>
  );
}

type FooterProps = {
  label?: string;
  disabled?: boolean;
  loading?: boolean;
  onPress: () => void;
};

export function OnboardingFooter({
  label = 'Continue',
  disabled,
  loading,
  onPress,
}: FooterProps) {
  const insets = useSafeAreaInsets();
  const isDisabled = Boolean(disabled || loading);

  return (
    <View
      style={[
        styles.footer,
        { paddingBottom: Math.max(insets.bottom, space.lg) },
      ]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled: isDisabled, busy: Boolean(loading) }}
        disabled={isDisabled}
        onPress={onPress}
        style={({ pressed }) => [
          styles.primaryBtn,
          pressed && !isDisabled && styles.primaryBtnPressed,
          isDisabled && styles.primaryBtnDisabled,
        ]}>
        {loading ? (
          <ActivityIndicator color={colors.onPrimary} />
        ) : (
          <Text style={[typography.labelLg, styles.primaryText]}>{label}</Text>
        )}
      </Pressable>
    </View>
  );
}

/** Legacy alias kept unused-safe for any older imports. */
export const OnboardingChrome = OnboardingStepHeader;

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingHorizontal: space.pageMargin,
    paddingTop: space.md,
    paddingBottom: 12,
  },
  track: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
  },
  segment: {
    flex: 1,
    height: 6,
    borderRadius: radii.pill,
  },
  segmentActive: {
    backgroundColor: colors.primary,
  },
  segmentInactive: {
    backgroundColor: colors.border,
  },
  counter: {
    color: colors.onSurfaceVariant,
    fontVariant: ['tabular-nums'],
  },
  footer: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: space.pageMargin,
    paddingTop: 12,
  },
  primaryBtn: {
    width: '100%',
    minHeight: 52,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
    paddingVertical: 12,
  },
  primaryBtnPressed: {
    backgroundColor: colors.primaryDark,
  },
  primaryBtnDisabled: {
    opacity: 0.48,
  },
  primaryText: {
    color: colors.onPrimary,
  },
});
