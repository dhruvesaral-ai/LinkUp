import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { SoftButton } from '../../components/SoftButton';
import { useWallet } from '../../context/WalletContext';
import { formatInrAmount } from '../../data/coinPackages';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'PaymentPending'>;

/** Pending verification screen communicating automatic credit once store verification completes. */
export function PaymentPendingScreen({ navigation, route }: Props) {
  const { selectedPackage, referenceId } = route.params;
  const { recordPurchase } = useWallet();

  const checkStatus = () => {
    const txn = recordPurchase(selectedPackage);
    navigation.replace('PaymentSuccessful', {
      coinsPurchased: selectedPackage.coins,
      transactionId: txn.id,
    });
  };

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}>
      <View style={styles.center}>
        <View style={styles.pendingCircle}>
          <MaterialIcons
            name="schedule"
            size={36}
            color={colors.onPrimaryLight}
          />
        </View>

        <View style={styles.copy}>
          <View style={styles.statusPill}>
            <Text style={[typography.labelSm, styles.statusText]}>
              Pending verification
            </Text>
          </View>
          <Text style={[typography.headlineLg, styles.headline]}>
            We&apos;re confirming your purchase.
          </Text>
          <Text style={[typography.bodyMd, styles.supporting]}>
            Your coins will be credited to your wallet automatically as soon as
            verification completes.
          </Text>
        </View>

        <View style={styles.detailsCard}>
          <View style={styles.row}>
            <Text style={[typography.bodyMd, styles.label]}>Package</Text>
            <Text style={[typography.labelMd, styles.value]}>
              {selectedPackage.coins.toLocaleString('en-IN')} coins
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={[typography.bodyMd, styles.label]}>Amount paid</Text>
            <Text style={[typography.labelMd, styles.value]}>
              {formatInrAmount(selectedPackage.priceInr)}
            </Text>
          </View>
          <View style={styles.dividerRow}>
            <Text style={[typography.bodySm, styles.label]}>Reference</Text>
            <Text style={[typography.labelSm, styles.value]}>{referenceId}</Text>
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <SoftButton
          label="Check Status"
          variant="primary"
          onPress={checkStatus}
        />
        <SoftButton
          label="Back to Wallet"
          variant="secondary"
          onPress={() => navigation.navigate('MyWallet')}
        />
      </View>
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surface,
    paddingHorizontal: space.pageMargin,
    paddingTop: 40,
    paddingBottom: space.xl,
    justifyContent: 'space-between',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.lg,
  },
  pendingCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    alignItems: 'center',
    gap: space.sm,
    maxWidth: 300,
  },
  statusPill: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
  },
  statusText: {
    color: colors.onPrimaryLight,
  },
  headline: {
    color: colors.onSurface,
    textAlign: 'center',
  },
  supporting: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  detailsCard: {
    width: '100%',
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.md,
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    color: colors.onSurfaceVariant,
  },
  value: {
    color: colors.onSurface,
    fontVariant: ['tabular-nums'],
  },
  dividerRow: {
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  footer: {
    gap: 10,
  },
});
