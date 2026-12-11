import React from 'react';
import Feather from 'react-native-vector-icons/Feather';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { BottomSheetModal } from '../BottomSheetModal';
import { SoftButton } from '../SoftButton';
import { VerifiedBadge } from '../VerifiedBadge';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = {
  visible: boolean;
  creatorName: string;
  creatorAvatarUri?: string;
  creatorVerified?: boolean;
  priceCoins: number;
  balance: number;
  onConfirm: () => void;
  onCancel: () => void;
};

export function FirstPaidMessageSheet({
  visible,
  creatorName,
  creatorAvatarUri,
  creatorVerified,
  priceCoins,
  balance,
  onConfirm,
  onCancel,
}: Props) {
  const afterBalance = Math.max(0, balance - priceCoins);

  return (
    <BottomSheetModal visible={visible} onClose={onCancel}>
      <View style={styles.creatorRow}>
        {creatorAvatarUri ? (
          <Image
            source={{ uri: creatorAvatarUri }}
            style={styles.avatar}
            resizeMode="cover"
          />
        ) : (
          <View
            style={[
              styles.avatar,
              { alignItems: 'center', justifyContent: 'center' },
            ]}
          >
            <Feather name="user" size={20} color={colors.onSurfaceVariant} />
          </View>
        )}
        <View style={styles.creatorCopy}>
          <View style={styles.nameRow}>
            <Text numberOfLines={1} style={[typography.titleMd, styles.name]}>
              Message {creatorName}
            </Text>
            {creatorVerified ? <VerifiedBadge size={18} /> : null}
          </View>
          <Text style={[typography.bodySm, styles.subtext]}>
            Coins are deducted when Vibelo saves your message.
          </Text>
        </View>
      </View>

      <View style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <Text style={[typography.bodyMd, styles.label]}>
            Price per message
          </Text>
          <Text style={[typography.labelMd, styles.value]}>
            {priceCoins} coins
          </Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={[typography.bodyMd, styles.label]}>
            Available balance
          </Text>
          <Text style={[typography.labelMd, styles.value]}>
            {balance} coins
          </Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.summaryRow}>
          <Text style={[typography.labelMd, styles.afterLabel]}>
            Balance after sending
          </Text>
          <Text style={[typography.labelMd, styles.afterValue]}>
            {afterBalance} coins
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Send Message"
          onPress={onConfirm}
          style={({ pressed }) => [
            styles.primaryBtn,
            pressed && styles.primaryBtnPressed,
          ]}
        >
          <Text style={[typography.labelLg, styles.primaryText]}>
            Send Message · {priceCoins} coins
          </Text>
        </Pressable>

        <SoftButton label="Cancel" variant="secondary" onPress={onCancel} />
      </View>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  creatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: space.xs,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceSecondary,
  },
  creatorCopy: {
    flex: 1,
    gap: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
  },
  name: {
    color: colors.onSurface,
    flexShrink: 1,
  },
  subtext: {
    color: colors.onSurfaceVariant,
  },
  summaryCard: {
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.md,
    gap: 10,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  label: {
    color: colors.onSurfaceVariant,
  },
  value: {
    color: colors.onSurface,
    fontVariant: ['tabular-nums'],
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  afterLabel: {
    color: colors.onSurface,
  },
  afterValue: {
    color: colors.primaryDark,
    fontVariant: ['tabular-nums'],
  },
  actions: {
    gap: space.sm,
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
  primaryText: {
    color: colors.onPrimary,
  },
});
