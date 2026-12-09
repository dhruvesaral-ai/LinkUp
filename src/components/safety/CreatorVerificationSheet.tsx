import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { BottomSheetModal } from '../BottomSheetModal';
import { SoftButton } from '../SoftButton';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = {
  visible: boolean;
  onVisitSafetyCentre: () => void;
  onClose: () => void;
};

/** Informational bottom sheet opened when tapping a creator's verified badge. */
export function CreatorVerificationSheet({
  visible,
  onVisitSafetyCentre,
  onClose,
}: Props) {
  return (
    <BottomSheetModal visible={visible} onClose={onClose}>
      <View style={styles.hero}>
        <View style={styles.iconCircle}>
          <MaterialIcons name="verified" size={40} color={colors.verified} />
        </View>

        <View style={styles.titleRow}>
          <Text style={[typography.headlineMd, styles.title]}>
            Verified creator
          </Text>
          <MaterialIcons name="verified" size={20} color={colors.verified} />
        </View>

        <Text style={[typography.bodyMd, styles.body]}>
          The verified badge indicates that Vibelo’s onboarding team has
          reviewed this creator’s profile photos and account authenticity before
          listing.
        </Text>
      </View>

      <View style={styles.noticeBox}>
        <MaterialIcons
          name="info-outline"
          size={20}
          color={colors.onSurfaceSecondary}
          style={styles.noticeIcon}
        />
        <Text style={[typography.bodySm, styles.noticeText]}>
          Verification helps confirm profile authenticity, but it does not
          guarantee someone’s behaviour. You can report or block any creator at
          any time.
        </Text>
      </View>

      <View style={styles.actions}>
        <SoftButton
          label="Visit Safety Centre"
          variant="primary"
          onPress={onVisitSafetyCentre}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          onPress={onClose}
          style={styles.closeBtn}>
          <Text style={[typography.labelMd, styles.closeText]}>Close</Text>
        </Pressable>
      </View>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    gap: space.sm,
    paddingTop: space.xs,
  },
  iconCircle: {
    width: 76,
    height: 76,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  title: {
    color: colors.onSurface,
  },
  body: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    paddingHorizontal: space.sm,
  },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.sm,
    backgroundColor: colors.surfaceSecondary,
    borderRadius: radii.lg,
    padding: space.md,
  },
  noticeIcon: {
    marginTop: 2,
  },
  noticeText: {
    flex: 1,
    color: colors.onSurfaceSecondary,
  },
  actions: {
    gap: space.sm,
    paddingTop: space.xs,
  },
  closeBtn: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  closeText: {
    color: colors.onSurfaceVariant,
  },
});
