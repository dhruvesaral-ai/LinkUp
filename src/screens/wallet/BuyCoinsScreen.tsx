import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useRef, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { IconCircleButton } from '../../components/IconCircleButton';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { SoftButton } from '../../components/SoftButton';
import { useWallet } from '../../context/WalletContext';
import { formatInrAmount } from '../../data/coinPackages';
import { useCoinBundles } from '../../hooks/usePricingCatalog';
import type { RootStackParamList } from '../../navigation/types';
import { walletService } from '../../services/wallet.service';
import { colors, radii, space, typography } from '../../theme/tokens';

const coinIllustration = require('../../../assets/illustrations/coin-topup-illustration.png');

type Props = NativeStackScreenProps<RootStackParamList, 'BuyCoins'>;

export function BuyCoinsScreen({ navigation }: Props) {
  const { testWallet, refresh } = useWallet();
  const { data: packages, failed, retry } = useCoinBundles();
  const [selectedId, setSelectedId] = useState<string>();
  const [busy, setBusy] = useState(false);
  const actionInProgress = useRef(false);
  const [walletError, setWalletError] = useState(false);
  const [notice, setNotice] = useState('');

  const loadWallet = useCallback(async () => {
    setWalletError(false);
    try {
      await refresh();
    } catch {
      setWalletError(true);
    }
  }, [refresh]);
  useFocusEffect(
    useCallback(() => {
      void loadWallet();
    }, [loadWallet]),
  );

  const selectedPackage =
    packages?.find(item => item.id === selectedId) ?? packages?.[0];

  async function run(action: () => Promise<void>) {
    if (actionInProgress.current) return;
    actionInProgress.current = true;
    setBusy(true);
    setNotice('');
    try {
      await action();
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : 'Test checkout did not complete.',
      );
    } finally {
      await loadWallet();
      actionInProgress.current = false;
      setBusy(false);
    }
  }

  function checkout() {
    if (!selectedPackage || !testWallet?.testCheckoutEnabled) return;
    void run(async () => {
      const { default: RazorpayCheckout } = await import(
        'react-native-razorpay'
      );
      const order = await walletService.createOrder(selectedPackage.id);
      let payment;
      try {
        payment = await RazorpayCheckout.open({
          key: order.keyId,
          order_id: order.orderId,
          amount: order.amountPaise,
          currency: order.currency,
          name: 'Vibelo',
          description: `${order.coinAmount} test coins`,
        });
      } catch {
        setNotice(
          'Test checkout closed. You can check the payment status below.',
        );
        return;
      }
      const { credited } = await walletService.verify(
        order.purchaseId,
        payment,
      );
      setNotice(
        credited
          ? 'Test coins credited.'
          : 'Payment is awaiting capture. Check its status below.',
      );
    });
  }

  return (
    <ScreenSafeArea edges={['top', 'left', 'right']} style={styles.screen}>
      <View style={styles.header}>
        <IconCircleButton
          icon="arrow-left"
          accessibilityLabel="Back to Wallet"
          onPress={() => navigation.goBack()}
        />

        <View style={styles.balancePill}>
          <MaterialIcons
            name="monetization-on"
            size={16}
            color={colors.primaryDark}
          />
          <Text style={[typography.labelMd, styles.balancePillText]}>
            {testWallet
              ? `${testWallet.testBalance.toLocaleString('en-IN')} test coins`
              : 'Test wallet'}
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <Text style={[typography.headlineLg, styles.headline]}>
            More coins. More conversations.
          </Text>
          <Text style={[typography.bodyMd, styles.supporting]}>
            Keep the good conversations going.
          </Text>
        </View>

        {failed ? (
          <Pressable accessibilityRole="button" onPress={retry}>
            <Text style={styles.supporting}>
              Couldn’t load coin bundles. Tap to retry.
            </Text>
          </Pressable>
        ) : !packages?.length ? (
          <Text style={styles.supporting}>
            {packages ? 'No coin bundles available.' : 'Loading coin bundles…'}
          </Text>
        ) : null}
        {testWallet?.testCheckoutEnabled ? (
          <Text style={[typography.bodyMd, styles.supporting]}>
            Test Mode · No real money is collected.
          </Text>
        ) : (
          <Text style={[typography.bodyMd, styles.supporting]}>
            {walletError
              ? 'Couldn’t load test checkout.'
              : testWallet
              ? 'Test checkout is currently unavailable.'
              : 'Loading test checkout…'}
          </Text>
        )}
        {walletError && (
          <SoftButton
            label="Retry checkout connection"
            disabled={busy}
            onPress={() => void loadWallet()}
          />
        )}

        <View style={styles.grid} accessibilityRole="radiogroup">
          {packages?.map(pkg => {
            const active = pkg.id === selectedPackage?.id;
            return (
              <Pressable
                key={pkg.id}
                accessibilityRole="radio"
                accessibilityState={{ checked: active }}
                onPress={() => setSelectedId(pkg.id)}
                style={({ pressed }) => [
                  styles.pkgCard,
                  active ? styles.pkgActive : styles.pkgIdle,
                  pressed && !active && styles.pkgPressed,
                ]}
              >
                <View style={styles.pkgTopRow}>
                  <View
                    style={[
                      styles.pkgCoinCircle,
                      active ? styles.pkgCoinActive : styles.pkgCoinIdle,
                    ]}
                  >
                    <Image
                      source={coinIllustration}
                      style={styles.pkgCoinImg}
                      resizeMode="contain"
                    />
                  </View>

                  {pkg.badge ? (
                    <View
                      style={[
                        styles.badge,
                        pkg.badge === 'Popular'
                          ? styles.popularBadge
                          : styles.bestValueBadge,
                      ]}
                    >
                      <Text
                        style={[
                          typography.labelSm,
                          pkg.badge === 'Popular'
                            ? styles.popularText
                            : styles.bestValueText,
                        ]}
                      >
                        {pkg.badge}
                      </Text>
                    </View>
                  ) : null}
                </View>

                <View style={styles.pkgBottom}>
                  <Text
                    style={[
                      typography.titleMd,
                      active ? styles.pkgCoinsActive : styles.pkgCoinsIdle,
                    ]}
                  >
                    {pkg.coins.toLocaleString('en-IN')} coins
                  </Text>
                  <Text
                    style={[
                      typography.labelMd,
                      active ? styles.pkgPriceActive : styles.pkgPriceIdle,
                    ]}
                  >
                    {formatInrAmount(pkg.priceInr)}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
        {testWallet?.testCheckoutEnabled && selectedPackage && (
          <SoftButton
            label={
              busy
                ? 'Working…'
                : `Test checkout · ${formatInrAmount(selectedPackage.priceInr)}`
            }
            variant="primary"
            disabled={busy}
            onPress={checkout}
          />
        )}
        {!!notice && (
          <Text accessibilityRole="alert" style={styles.supporting}>
            {notice}
          </Text>
        )}
        {testWallet?.testCheckoutEnabled && testWallet.pending.length > 0 && (
          <View style={styles.hero}>
            <Text style={[typography.titleMd, styles.headline]}>
              Unconfirmed test orders
            </Text>
            {testWallet.pending.map(order => (
              <SoftButton
                key={order.id}
                disabled={busy}
                label={`Check ${order.bundleName} · ${order.id.slice(-6)}`}
                onPress={() =>
                  void run(async () => {
                    const { credited } = await walletService.reconcile(
                      order.id,
                    );
                    setNotice(
                      credited
                        ? 'Test coins credited.'
                        : 'No captured payment was found for this order.',
                    );
                  })
                }
              />
            ))}
          </View>
        )}
      </ScrollView>
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surface,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.pageMargin,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  balancePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  balancePillText: {
    color: colors.onPrimaryLight,
    fontVariant: ['tabular-nums'],
  },
  content: {
    paddingHorizontal: space.pageMargin,
    paddingTop: space.md,
    paddingBottom: space.xl,
    gap: space.lg,
  },
  hero: {
    gap: 6,
  },
  headline: {
    color: colors.onSurface,
  },
  supporting: {
    color: colors.onSurfaceVariant,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  pkgCard: {
    width: '48.2%',
    borderRadius: radii.xl,
    padding: space.md,
    gap: 14,
  },
  pkgIdle: {
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pkgActive: {
    backgroundColor: colors.primaryLight,
    borderWidth: 2,
    borderColor: colors.primaryDark,
  },
  pkgPressed: {
    backgroundColor: colors.surfaceSecondary,
  },
  pkgTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  pkgCoinCircle: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  pkgCoinIdle: {
    backgroundColor: colors.primaryLight,
  },
  pkgCoinActive: {
    backgroundColor: colors.surfaceCard,
  },
  pkgCoinImg: {
    width: 30,
    height: 30,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radii.pill,
  },
  popularBadge: {
    backgroundColor: colors.primary,
  },
  bestValueBadge: {
    backgroundColor: colors.surfaceSecondary,
  },
  popularText: {
    color: colors.onPrimary,
  },
  bestValueText: {
    color: colors.onSurfaceSecondary,
  },
  pkgBottom: {
    gap: 2,
  },
  pkgCoinsIdle: {
    color: colors.onSurface,
    fontVariant: ['tabular-nums'],
  },
  pkgCoinsActive: {
    color: colors.onPrimaryLight,
    fontVariant: ['tabular-nums'],
  },
  pkgPriceIdle: {
    color: colors.onSurfaceVariant,
    fontVariant: ['tabular-nums'],
  },
  pkgPriceActive: {
    color: colors.onPrimaryLight,
    fontVariant: ['tabular-nums'],
  },
});
