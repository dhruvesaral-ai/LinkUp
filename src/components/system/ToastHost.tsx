import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { TOAST_DEFAULTS, useToast } from '../../context/ToastContext';
import { colors, radii, space, typography } from '../../theme/tokens';

/** Global floating pill snackbar/toast host positioned above bottom navigation & safe area. */
export function ToastHost() {
  const insets = useSafeAreaInsets();
  const { activeToast, dismissToast } = useToast();

  if (!activeToast) {
    return null;
  }

  const preset = TOAST_DEFAULTS[activeToast.variant];
  const label = activeToast.message ?? preset.message;
  const actionLabel =
    activeToast.onAction && (activeToast.actionLabel ?? preset.defaultAction);

  const toneContainer =
    preset.tone === 'dark'
      ? styles.darkPill
      : preset.tone === 'honey'
      ? styles.honeyPill
      : preset.tone === 'error'
      ? styles.errorPill
      : preset.tone === 'success'
      ? styles.successPill
      : preset.tone === 'secondary'
      ? styles.secondaryPill
      : styles.lightPill;

  const textColor =
    preset.tone === 'dark'
      ? colors.surface
      : preset.tone === 'error'
      ? colors.onError
      : preset.tone === 'success'
      ? colors.onSuccess
      : colors.onSurface;

  const iconColor =
    preset.tone === 'dark'
      ? colors.primary
      : preset.tone === 'honey'
      ? colors.primaryDark
      : preset.tone === 'error'
      ? colors.onError
      : preset.tone === 'success'
      ? colors.onSuccess
      : colors.onSurfaceVariant;

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.host,
        { bottom: Math.max(insets.bottom, 16) + 72 },
      ]}>
      <Pressable
        accessibilityRole="alert"
        onPress={dismissToast}
        style={[styles.pill, toneContainer]}>
        <View style={styles.left}>
          <MaterialIcons name={preset.icon} size={20} color={iconColor} />
          <Text numberOfLines={2} style={[typography.labelMd, styles.pillText, { color: textColor }]}>
            {label}
          </Text>
        </View>

        {actionLabel && activeToast.onAction ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              activeToast.onAction?.();
              dismissToast();
            }}
            hitSlop={8}
            style={[
              styles.actionBtn,
              preset.tone === 'error' && styles.errorActionBtn,
            ]}>
            <Text
              style={[
                typography.labelSm,
                {
                  color:
                    preset.tone === 'dark'
                      ? colors.primary
                      : colors.onSurface,
                },
              ]}>
              {actionLabel}
            </Text>
          </Pressable>
        ) : null}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    left: space.pageMargin,
    right: space.pageMargin,
    zIndex: 999,
    alignItems: 'center',
  },
  pill: {
    width: '100%',
    borderRadius: radii.pill,
    paddingHorizontal: space.md,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  left: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  pillText: {
    flexShrink: 1,
  },
  darkPill: {
    backgroundColor: colors.onSurface,
  },
  lightPill: {
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  honeyPill: {
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  secondaryPill: {
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  successPill: {
    backgroundColor: colors.success,
  },
  errorPill: {
    backgroundColor: colors.error,
  },
  actionBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  errorActionBtn: {
    backgroundColor: colors.surfaceCard,
  },
});
