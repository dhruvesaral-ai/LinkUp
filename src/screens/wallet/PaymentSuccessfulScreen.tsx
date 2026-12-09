import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { SoftButton } from '../../components/SoftButton';
import { useWallet } from '../../context/WalletContext';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'PaymentSuccessful'>;

/** Celebratory purchase confirmation returning user to prior flow or transaction receipt. */
export function PaymentSuccessfulScreen({ navigation, route }: Props) {
  const { coinsPurchased, transactionId } = route.params;
  const { balance } = useWallet();

  const handleContinue = () => {
    const routes = navigation.getState().routes;
    const prevRoute = routes[routes.length - 2]?.name;
    if (prevRoute === 'BuyCoins' && routes.length >= 3) {
      navigation.pop(2);
      return;
    }
    navigation.goBack();
  };

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}>
      <View style={styles.center}>
        <View style={styles.successOuter}>
          <View style={styles.successInner}>
            <MaterialIcons
              name="check-circle"
              size={56}
              color={colors.success}
            />
          </View>
        </View>

        <View style={styles.copy}>
          <Text style={[typography.headlineLg, styles.headline]}>
            You&apos;re ready to connect!
          </Text>
          <Text style={[typography.bodyMd, styles.supporting]}>
            Your coins have been added to your Vibelo wallet.
          </Text>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.row}>
            <Text style={[typography.bodyMd, styles.label]}>
              Coins purchased
            </Text>
            <View style={styles.creditPill}>
              <Text style={[typography.labelSm, styles.creditText]}>
                +{coinsPurchased.toLocaleString('en-IN')} coins
              </Text>
            </View>
          </View>

          <View style={styles.dividerRow}>
            <Text style={[typography.labelMd, styles.totalLabel]}>
              Updated balance
            </Text>
            <Text style={[typography.titleMd, styles.totalValue]}>
              {balance.toLocaleString('en-IN')} coins
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <SoftButton
          label="Continue"
          variant="primary"
          onPress={handleContinue}
        />
        <SoftButton
          label="View Transaction"
          variant="secondary"
          onPress={() =>
            navigation.replace('TransactionDetails', { transactionId })
          }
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
  successOuter: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successInner: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    alignItems: 'center',
    gap: space.sm,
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
  summaryCard: {
    width: '100%',
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.md,
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    color: colors.onSurfaceVariant,
  },
  creditPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.success,
  },
  creditText: {
    color: colors.onSuccess,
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
  totalLabel: {
    color: colors.onSurface,
  },
  totalValue: {
    color: colors.onSurface,
    fontVariant: ['tabular-nums'],
  },
  footer: {
    gap: 10,
  },
});
