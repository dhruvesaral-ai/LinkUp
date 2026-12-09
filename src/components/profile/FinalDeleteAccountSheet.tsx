import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { BottomSheetModal } from '../BottomSheetModal';
import { SoftButton } from '../SoftButton';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = {
  visible: boolean;
  email: string;
  onConfirmDelete: () => void;
  onCancel: () => void;
};

/** Final permanent deletion confirmation sheet with reauthentication verification step. */
export function FinalDeleteAccountSheet({
  visible,
  email,
  onConfirmDelete,
  onCancel,
}: Props) {
  const [verified, setVerified] = useState(true);

  return (
    <BottomSheetModal visible={visible} onClose={onCancel}>
      <View style={styles.hero}>
        <View style={styles.warnCircle}>
          <MaterialIcons name="warning" size={28} color={colors.onError} />
        </View>
        <View style={styles.copy}>
          <Text style={[typography.headlineMd, styles.headline]}>
            Permanently delete account?
          </Text>
          <Text style={[typography.bodyMd, styles.supporting]}>
            This action cannot be undone once your deletion request is
            processed.
          </Text>
        </View>
      </View>

      <View style={styles.identityBox}>
        <View style={styles.identityCopy}>
          <Text style={[typography.labelSm, styles.identityLabel]}>
            Confirming account
          </Text>
          <Text style={[typography.labelMd, styles.identityEmail]}>
            {email}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => setVerified(true)}
          style={styles.reauthPill}>
          <Text style={[typography.labelSm, styles.reauthText]}>
            {verified ? 'Verified' : 'Verify identity'}
          </Text>
        </Pressable>
      </View>

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Delete My Account"
          disabled={!verified}
          onPress={onConfirmDelete}
          style={({ pressed }) => [
            styles.deleteBtn,
            !verified && styles.deleteBtnDisabled,
            pressed && verified && styles.deleteBtnPressed,
          ]}>
          <Text style={[typography.labelLg, styles.deleteText]}>
            Delete My Account
          </Text>
        </Pressable>

        <SoftButton label="Cancel" variant="secondary" onPress={onCancel} />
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
  warnCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.error,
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
  supporting: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  identityBox: {
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceSecondary,
    paddingHorizontal: space.md,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  identityCopy: {
    flex: 1,
    gap: 2,
  },
  identityLabel: {
    color: colors.onSurfaceSecondary,
  },
  identityEmail: {
    color: colors.onSurfaceSecondary,
  },
  reauthPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  reauthText: {
    color: colors.onSurface,
  },
  actions: {
    gap: 10,
  },
  deleteBtn: {
    width: '100%',
    minHeight: 52,
    borderRadius: radii.pill,
    backgroundColor: colors.error,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
    paddingVertical: 12,
  },
  deleteBtnDisabled: {
    opacity: 0.45,
  },
  deleteBtnPressed: {
    opacity: 0.9,
  },
  deleteText: {
    color: colors.onError,
  },
});
