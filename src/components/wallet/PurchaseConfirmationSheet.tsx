import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { BottomSheetModal } from '../BottomSheetModal';
import { SoftButton } from '../SoftButton';
import { formatInrAmount, type CoinPackage } from '../../data/coinPackages';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = {
  visible: boolean;
  selectedPackage: CoinPackage;
  currentBalance: number;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Compact purchase confirmation bottom sheet before starting native store checkout. */
export function PurchaseConfirmationSheet({
  visible,
  selectedPackage,
  currentBalance,
  onConfirm,
  onCancel,
}: Props) {
  const afterBalance = currentBalance + selectedPackage.coins;

  return (
    <BottomSheetModal visible={visible} onClose={onCancel}>
      <View style={styles.pkgHeader}>
        <View style={styles.pkgIdentity}>
          <View style={styles.coinCircle}>
            <MaterialIcons
              name="monetization-on"
              size={24}
              color={colors.primaryDark}
            />
          </View>
          <View style={styles.pkgCopy}>
            <Text style={[typography.titleMd, styles.pkgTitle]}>
              {selectedPackage.coins.toLocaleString('en-IN')} coins package
            </Text>
            <Text style={[typography.bodySm, styles.pkgSubtitle]}>
              {selectedPackage.subtitle ?? 'Vibelo digital coin pack'}
            </Text>
          </View>
        </View>
        <Text style={[typography.titleLg, styles.price]}>
          {formatInrAmount(selectedPackage.priceInr)}
        </Text>
      </View>

      <View style={styles.breakdownCard}>
        <View style={styles.row}>
          <Text style={[typography.bodyMd, styles.label]}>Coins to add</Text>
          <Text style={[typography.labelMd, styles.value]}>
            +{selectedPackage.coins.toLocaleString('en-IN')} coins
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={[typography.bodyMd, styles.label]}>Current balance</Text>
          <Text style={[typography.labelMd, styles.value]}>
            {currentBalance.toLocaleString('en-IN')} coins
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={[typography.bodyMd, styles.label]}>
            Balance after purchase
          </Text>
          <Text style={[typography.labelMd, styles.value]}>
            {afterBalance.toLocaleString('en-IN')} coins
          </Text>
        </View>
        <View style={styles.dividerRow}>
          <Text style={[typography.labelMd, styles.totalLabel]}>Total price</Text>
          <Text style={[typography.labelLg, styles.totalValue]}>
            {formatInrAmount(selectedPackage.priceInr)}
          </Text>
        </View>
      </View>

      <Text style={[typography.bodySm, styles.disclaimer]}>
        Processed securely through your app store account.
      </Text>

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Continue to Purchase"
          onPress={onConfirm}
          style={({ pressed }) => [
            styles.primaryBtn,
            pressed && styles.primaryBtnPressed,
          ]}>
          <Text style={[typography.labelLg, styles.primaryText]}>
            Continue to Purchase
          </Text>
        </Pressable>

        <SoftButton label="Cancel" variant="secondary" onPress={onCancel} />
      </View>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  pkgHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    paddingTop: space.xs,
  },
  pkgIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  coinCircle: {
    width: 48,
    height: 48,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pkgCopy: {
    flex: 1,
    gap: 2,
  },
  pkgTitle: {
    color: colors.onSurface,
    fontVariant: ['tabular-nums'],
  },
  pkgSubtitle: {
    color: colors.onSurfaceVariant,
  },
  price: {
    color: colors.onSurface,
    fontVariant: ['tabular-nums'],
  },
  breakdownCard: {
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.md,
    gap: 10,
  },
  row: {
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
  dividerRow: {
    paddingTop: space.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  totalLabel: {
    color: colors.onSurface,
  },
  totalValue: {
    color: colors.onSurface,
    fontVariant: ['tabular-nums'],
  },
  disclaimer: {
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
