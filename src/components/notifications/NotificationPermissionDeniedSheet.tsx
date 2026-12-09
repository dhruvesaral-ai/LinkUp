import React from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { BottomSheetModal } from '../BottomSheetModal';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = {
  visible: boolean;
  onClose: () => void;
};

/** Compact bottom sheet shown when user previously denied OS notification permission. */
export function NotificationPermissionDeniedSheet({ visible, onClose }: Props) {
  return (
    <BottomSheetModal visible={visible} onClose={onClose}>
      <View style={styles.hero}>
        <View style={styles.iconCircle}>
          <MaterialIcons
            name="notifications-paused"
            size={28}
            color={colors.onPrimaryLight}
          />
        </View>

        <View style={styles.copy}>
          <Text style={[typography.headlineMd, styles.headline]}>
            Turn on notifications in Settings
          </Text>
          <Text style={[typography.bodyMd, styles.body]}>
            Enabling notifications ensures you receive incoming voice and video
            calls and new messages right away.
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open Settings"
          onPress={() => {
            onClose();
            Linking.openSettings().catch(() => {});
          }}
          style={({ pressed }) => [
            styles.primaryBtn,
            pressed && styles.primaryBtnPressed,
          ]}>
          <MaterialIcons name="settings" size={20} color={colors.onPrimary} />
          <Text style={[typography.labelLg, styles.primaryText]}>
            Open Settings
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Not Now"
          onPress={onClose}
          style={styles.notNowBtn}>
          <Text style={[typography.labelMd, styles.notNowText]}>Not Now</Text>
        </Pressable>
      </View>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    gap: space.md,
    paddingTop: space.xs,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    alignItems: 'center',
    gap: 6,
    maxWidth: 300,
  },
  headline: {
    color: colors.onSurface,
    textAlign: 'center',
  },
  body: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  actions: {
    gap: space.sm,
  },
  primaryBtn: {
    width: '100%',
    minHeight: 52,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: space.lg,
    paddingVertical: 12,
  },
  primaryBtnPressed: {
    backgroundColor: colors.primaryDark,
  },
  primaryText: {
    color: colors.onPrimary,
  },
  notNowBtn: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notNowText: {
    color: colors.onSurfaceVariant,
  },
});
