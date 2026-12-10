import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { IconCircleButton } from '../../components/IconCircleButton';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { PurchaseConfirmationSheet } from '../../components/wallet/PurchaseConfirmationSheet';
import { useWallet } from '../../context/WalletContext';
import { formatInrAmount } from '../../data/coinPackages';
import { useCoinBundles } from '../../hooks/usePricingCatalog';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

const coinIllustration = require('../../../assets/illustrations/coin-topup-illustration.png');

type Props = NativeStackScreenProps<RootStackParamList, 'BuyCoins'>;

/** Coin packages grid screen highlighting Popular & Best value packs with confirmation sheet trigger. */
export function BuyCoinsScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { balance } = useWallet();
  const { data: packages, failed, retry } = useCoinBundles();
  const [selectedId, setSelectedId] = useState<string>();
  const [confirmId, setConfirmId] = useState<string>();

  const selectedPackage =
    packages?.find(item => item.id === selectedId) ?? packages?.[0];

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
            {balance.toLocaleString('en-IN')} coins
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
      </ScrollView>

      {selectedPackage && (
        <View
          style={[
            styles.footer,
            { paddingBottom: Math.max(insets.bottom, 20) },
          ]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Continue · ${formatInrAmount(
              selectedPackage.priceInr,
            )}`}
            onPress={() => setConfirmId(selectedPackage.id)}
            style={({ pressed }) => [
              styles.continueBtn,
              pressed && styles.continueBtnPressed,
            ]}
          >
            <Text style={[typography.labelLg, styles.continueText]}>
              Continue · {formatInrAmount(selectedPackage.priceInr)}
            </Text>
          </Pressable>
        </View>
      )}

      {selectedPackage && (
        <PurchaseConfirmationSheet
          visible={confirmId === selectedPackage.id}
          selectedPackage={selectedPackage}
          currentBalance={balance}
          onConfirm={() => {
            setConfirmId(undefined);
            navigation.navigate('PaymentProcessing', { selectedPackage });
          }}
          onCancel={() => setConfirmId(undefined)}
        />
      )}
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
  footer: {
    paddingHorizontal: space.pageMargin,
    paddingTop: 12,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  continueBtn: {
    width: '100%',
    minHeight: 52,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
    paddingVertical: 12,
  },
  continueBtnPressed: {
    backgroundColor: colors.primaryDark,
  },
  continueText: {
    color: colors.onPrimary,
    fontVariant: ['tabular-nums'],
  },
});
