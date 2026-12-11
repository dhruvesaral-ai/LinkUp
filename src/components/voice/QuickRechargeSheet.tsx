import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { BottomSheetModal } from '../BottomSheetModal';
import { SkeletonBox } from '../system/SkeletonBox';
import { formatInrAmount } from '../../data/coinPackages';
import { useCoinBundles } from '../../hooks/usePricingCatalog';
import { colors, radii, space, typography } from '../../theme/tokens';

const coinIllustration = require('../../../assets/illustrations/coin-topup-illustration.png');

type Props = {
  visible: boolean;
  balance: number;
  ratePerMin: number;
  mode?: 'voice' | 'video' | 'chat';
  onViewAllPackages?: () => void;
  onClose: () => void;
};

/** Compact quick-recharge bottom sheet usable inside chat, voice calls, and video calls. */
export function QuickRechargeSheet({
  visible,
  balance,
  ratePerMin,
  mode = 'voice',
  onViewAllPackages,
  onClose,
}: Props) {
  const { data, failed, retry } = useCoinBundles(visible);
  const loadingPackages = visible && !failed && data === undefined;
  const packages = data?.slice(0, 3) ?? [];
  const [selectedId, setSelectedId] = useState<string>();
  const selectedPkg =
    packages.find(item => item.id === selectedId) ?? packages[1] ?? packages[0];

  const getEstimateLabel = (coins: number) => {
    const safeRate = Math.max(1, ratePerMin);
    const units = Math.floor(coins / safeRate);
    if (mode === 'chat') {
      return `+${units} ${units === 1 ? 'message' : 'messages'}`;
    }
    if (mode === 'video') {
      return `+${units} ${units === 1 ? 'min' : 'mins'} video call`;
    }
    return `+${units} ${units === 1 ? 'min' : 'mins'} voice call`;
  };

  return (
    <BottomSheetModal visible={visible} onClose={onClose}>
      <View style={styles.headerRow}>
        <View style={styles.headerCopy}>
          <Text style={[typography.headlineMd, styles.title]}>
            Quick recharge
          </Text>
          <Text style={[typography.bodySm, styles.subtext]}>
            Top up without leaving your conversation.
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          onPress={onClose}
          style={({ pressed }) => [
            styles.closeBtn,
            pressed && styles.closeBtnPressed,
          ]}
        >
          <MaterialIcons name="close" size={18} color={colors.onSurface} />
        </Pressable>
      </View>

      <View style={styles.balanceStrip}>
        <Text style={[typography.labelMd, styles.balanceLabel]}>
          Current balance
        </Text>
        <View style={styles.balanceRight}>
          <MaterialIcons
            name="monetization-on"
            size={18}
            color={colors.primaryDark}
          />
          <Text style={[typography.titleMd, styles.balanceValue]}>
            {balance.toLocaleString('en-IN')} coins
          </Text>
        </View>
      </View>

      <View
        style={styles.packages}
        accessibilityRole={loadingPackages ? 'progressbar' : 'radiogroup'}
        accessibilityLabel={
          loadingPackages ? 'Loading coin bundles' : undefined
        }
        accessibilityState={{ busy: loadingPackages }}
      >
        {failed ? (
          <Pressable accessibilityRole="button" onPress={retry}>
            <Text style={styles.subtext}>
              Couldn’t load coin bundles. Tap to retry.
            </Text>
          </Pressable>
        ) : data?.length === 0 ? (
          <Text style={styles.subtext}>No coin bundles available.</Text>
        ) : null}
        {loadingPackages &&
          [0, 1, 2].map(index => (
            <View key={index} style={[styles.pkgCard, styles.pkgIdle]}>
              <View style={styles.pkgLeft}>
                <SkeletonBox width={40} height={40} borderRadius={radii.pill} />
                <View style={styles.pkgMeta}>
                  <SkeletonBox width="60%" height={24} />
                  <SkeletonBox width="80%" height={16} />
                </View>
              </View>
              <View style={styles.pkgRight}>
                <SkeletonBox width={42} height={24} />
                <SkeletonBox width={20} height={20} borderRadius={radii.pill} />
              </View>
            </View>
          ))}
        {packages.map(pkg => {
          const active = pkg.id === selectedPkg?.id;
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
              <View style={styles.pkgLeft}>
                <View style={styles.coinCircle}>
                  <Image
                    source={coinIllustration}
                    style={styles.coinImg}
                    resizeMode="contain"
                  />
                </View>
                <View style={styles.pkgMeta}>
                  <View style={styles.pkgTitleRow}>
                    <Text
                      style={[
                        typography.titleMd,
                        active ? styles.pkgTextActive : styles.pkgTextIdle,
                      ]}
                    >
                      {pkg.coins.toLocaleString('en-IN')} coins
                    </Text>
                    {pkg.badge ? (
                      <View style={styles.popularBadge}>
                        <Text style={[typography.labelSm, styles.popularText]}>
                          {pkg.badge}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                  <Text
                    style={[
                      typography.bodySm,
                      active ? styles.pkgSubActive : styles.pkgSubIdle,
                    ]}
                  >
                    {getEstimateLabel(pkg.coins)}
                  </Text>
                </View>
              </View>

              <View style={styles.pkgRight}>
                <Text
                  style={[
                    typography.titleMd,
                    active ? styles.pkgTextActive : styles.pkgTextIdle,
                    styles.price,
                  ]}
                >
                  {formatInrAmount(pkg.priceInr)}
                </Text>
                <View
                  style={[
                    styles.radio,
                    active ? styles.radioActive : styles.radioIdle,
                  ]}
                >
                  {active ? (
                    <MaterialIcons
                      name="check"
                      size={14}
                      color={colors.surfaceCard}
                    />
                  ) : null}
                </View>
              </View>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.actions}>
        <Text style={[typography.bodySm, styles.subtext]}>
          Coin purchases are currently unavailable.
        </Text>
        {onViewAllPackages ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="View All Packages"
            onPress={onViewAllPackages}
            style={styles.viewAllBtn}
          >
            <Text style={[typography.labelMd, styles.viewAllText]}>
              View All Packages
            </Text>
          </Pressable>
        ) : null}
      </View>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  headerCopy: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: colors.onSurface,
  },
  subtext: {
    color: colors.onSurfaceVariant,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnPressed: {
    backgroundColor: colors.surfaceSecondary,
  },
  balanceStrip: {
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceSecondary,
    paddingHorizontal: space.md,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  balanceLabel: {
    color: colors.onSurfaceSecondary,
  },
  balanceRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  balanceValue: {
    color: colors.onSurfaceSecondary,
    fontVariant: ['tabular-nums'],
  },
  packages: {
    gap: 10,
  },
  pkgCard: {
    paddingHorizontal: space.md,
    paddingVertical: 12,
    borderRadius: radii.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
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
  pkgLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  coinCircle: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  coinImg: {
    width: 32,
    height: 32,
  },
  pkgMeta: {
    gap: 2,
    flex: 1,
  },
  pkgTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  pkgTextIdle: {
    color: colors.onSurface,
    fontVariant: ['tabular-nums'],
  },
  pkgTextActive: {
    color: colors.onPrimaryLight,
    fontVariant: ['tabular-nums'],
  },
  pkgSubIdle: {
    color: colors.onSurfaceVariant,
    fontVariant: ['tabular-nums'],
  },
  pkgSubActive: {
    color: colors.onPrimaryLight,
    fontVariant: ['tabular-nums'],
  },
  popularBadge: {
    paddingHorizontal: space.sm,
    paddingVertical: 2,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
  },
  popularText: {
    color: colors.onPrimary,
  },
  pkgRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  price: {
    fontVariant: ['tabular-nums'],
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioIdle: {
    borderWidth: 2,
    borderColor: colors.border,
  },
  radioActive: {
    backgroundColor: colors.onPrimary,
  },
  actions: {
    gap: 6,
  },
  viewAllBtn: {
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewAllText: {
    color: colors.onSurfaceVariant,
  },
});
