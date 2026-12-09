import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { BottomSheetModal } from '../BottomSheetModal';
import { VerifiedBadge } from '../VerifiedBadge';
import type { DiscoverCreator } from '../../data/mockCreators';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = {
  visible: boolean;
  creator: DiscoverCreator;
  enabled: boolean;
  onEnable: () => void;
  onDisable: () => void;
  onClose: () => void;
};

/** Bottom sheet letting users subscribe to a single gentle online alert for an offline creator. */
export function CreatorAvailabilityReminderSheet({
  visible,
  creator,
  enabled,
  onEnable,
  onDisable,
  onClose,
}: Props) {
  return (
    <BottomSheetModal visible={visible} onClose={onClose}>
      <View style={styles.creatorHero}>
        <Image
          source={{ uri: creator.photos[0] }}
          style={styles.avatar}
          resizeMode="cover"
        />
        <View style={styles.nameRow}>
          <Text style={[typography.titleLg, styles.name]}>
            {creator.fullName}
          </Text>
          {creator.isVerified ? <VerifiedBadge size={18} /> : null}
        </View>
        <View style={styles.offlineBadge}>
          <Text style={[typography.labelSm, styles.offlineText]}>
            {creator.status === 'on_call' ? 'On another call' : 'Offline'}
          </Text>
        </View>
      </View>

      {enabled ? (
        <>
          <View style={styles.enabledBanner}>
            <View style={styles.checkCircle}>
              <MaterialIcons name="check" size={18} color={colors.onSuccess} />
            </View>
            <View style={styles.enabledCopy}>
              <Text style={[typography.labelMd, styles.enabledTitle]}>
                Reminder is on
              </Text>
              <Text style={[typography.bodySm, styles.enabledDesc]}>
                You&apos;ll be notified when {creator.fullName} is online.
              </Text>
            </View>
          </View>

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Turn off reminder"
              onPress={onDisable}
              style={({ pressed }) => [
                styles.secondaryBtn,
                pressed && styles.secondaryBtnPressed,
              ]}>
              <MaterialIcons
                name="notifications-off"
                size={20}
                color={colors.onSurface}
              />
              <Text style={[typography.labelLg, styles.secondaryText]}>
                Turn off reminder
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={onClose}
              style={styles.cancelLink}>
              <Text style={[typography.labelMd, styles.cancelText]}>
                Back to Profile
              </Text>
            </Pressable>
          </View>
        </>
      ) : (
        <>
          <View style={styles.copyBlock}>
            <Text style={[typography.headlineMd, styles.headline]}>
              Catch them when they&apos;re back.
            </Text>
            <Text style={[typography.bodyMd, styles.desc]}>
              We&apos;ll send you a single gentle alert as soon as{' '}
              {creator.firstName} comes online.
            </Text>
          </View>

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Notify Me When Online"
              onPress={onEnable}
              style={({ pressed }) => [
                styles.primaryBtn,
                pressed && styles.primaryBtnPressed,
              ]}>
              <MaterialIcons
                name="notifications-active"
                size={20}
                color={colors.onPrimary}
              />
              <Text style={[typography.labelLg, styles.primaryText]}>
                Notify Me When Online
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={onClose}
              style={styles.cancelLink}>
              <Text style={[typography.labelMd, styles.cancelText]}>Cancel</Text>
            </Pressable>
          </View>
        </>
      )}
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  creatorHero: {
    alignItems: 'center',
    gap: 8,
    paddingTop: space.xs,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 1,
    borderColor: colors.border,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  name: {
    color: colors.onSurface,
  },
  offlineBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSecondary,
  },
  offlineText: {
    color: colors.onSurfaceSecondary,
  },
  copyBlock: {
    alignItems: 'center',
    gap: 6,
  },
  headline: {
    color: colors.onSurface,
    textAlign: 'center',
  },
  desc: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  enabledBanner: {
    borderRadius: radii.xl,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  checkCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  enabledCopy: {
    flex: 1,
    gap: 2,
  },
  enabledTitle: {
    color: colors.onPrimaryLight,
  },
  enabledDesc: {
    color: colors.onPrimaryLight,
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
  secondaryBtn: {
    width: '100%',
    minHeight: 52,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: space.lg,
    paddingVertical: 12,
  },
  secondaryBtnPressed: {
    backgroundColor: colors.surfaceSecondary,
  },
  secondaryText: {
    color: colors.onSurface,
  },
  cancelLink: {
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    color: colors.onSurfaceVariant,
  },
});
