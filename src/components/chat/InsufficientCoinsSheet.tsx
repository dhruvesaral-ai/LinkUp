import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { BottomSheetModal } from '../BottomSheetModal';
import { SoftButton } from '../SoftButton';
import { formatInrAmount } from '../../data/coinPackages';
import { useCoinBundles } from '../../hooks/usePricingCatalog';
import { colors, radii, space, typography } from '../../theme/tokens';

const coinIllustration = require('../../../assets/illustrations/coin-topup-illustration.png');

export type InsufficientCoinContext = 'message' | 'photo' | 'voice' | 'video';

const CONTEXT_ACTION_TEXT: Record<InsufficientCoinContext, string> = {
  message: 'send this message',
  photo: 'share this photo',
  voice: 'start a voice call',
  video: 'start a video call',
};

type Props = {
  visible: boolean;
  currentBalance: number;
  requiredCoins: number;
  requiredLabel?: string;
  context?: InsufficientCoinContext;
  onRecharge: () => void;
  onCancel: () => void;
};

/** Reusable insufficient-balance bottom sheet parameterized across messaging, photos, voice, and video calls. */
export function InsufficientCoinsSheet({
  visible,
  currentBalance,
  requiredCoins,
  context = 'message',
  onRecharge,
  onCancel,
}: Props) {
  const shortfall = Math.max(1, requiredCoins - currentBalance);
  const { data: bundles } = useCoinBundles(visible);
  const recommended = bundles?.find(bundle => bundle.coins >= shortfall);

  return (
    <BottomSheetModal visible={visible} onClose={onCancel}>
      <View style={styles.hero}>
        <View style={styles.illustrationWrap}>
          <Image
            source={coinIllustration}
            style={styles.illustration}
            resizeMode="contain"
          />
        </View>
        <Text style={[typography.headlineMd, styles.headline]}>
          Let&apos;s top up your coins
        </Text>
        <Text style={[typography.bodyMd, styles.supporting]}>
          You need {shortfall} more {shortfall === 1 ? 'coin' : 'coins'} to{' '}
          {CONTEXT_ACTION_TEXT[context]}.
        </Text>
      </View>

      <View style={styles.summaryCard}>
        <View style={styles.row}>
          <Text style={[typography.bodyMd, styles.label]}>Current balance</Text>
          <Text style={[typography.labelMd, styles.value]}>
            {currentBalance} coins
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={[typography.bodyMd, styles.label]}>Required coins</Text>
          <Text style={[typography.labelMd, styles.value]}>
            {requiredCoins} coins
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={[typography.bodyMd, styles.label]}>Shortfall</Text>
          <Text style={[typography.labelMd, styles.value]}>
            {shortfall} coins
          </Text>
        </View>
        {recommended && (
          <View style={styles.dividerRow}>
            <Text style={[typography.labelMd, styles.recLabel]}>
              Recommended pack
            </Text>
            <View style={styles.recPill}>
              <Text style={[typography.labelMd, styles.recText]}>
                {recommended.coins} coins ·{' '}
                {formatInrAmount(recommended.priceInr)}
              </Text>
            </View>
          </View>
        )}
      </View>

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Get More Coins"
          onPress={onRecharge}
          style={({ pressed }) => [
            styles.primaryBtn,
            pressed && styles.primaryBtnPressed,
          ]}
        >
          <Text style={[typography.labelLg, styles.primaryText]}>
            Get More Coins
          </Text>
        </Pressable>

        <SoftButton label="Not Now" variant="secondary" onPress={onCancel} />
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
  illustrationWrap: {
    width: 96,
    height: 96,
    borderRadius: radii.xl,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  illustration: {
    width: '100%',
    height: '100%',
  },
  headline: {
    color: colors.onSurface,
    textAlign: 'center',
  },
  supporting: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    maxWidth: 280,
  },
  summaryCard: {
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.md,
    gap: space.sm,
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
  recLabel: {
    color: colors.onSurface,
  },
  recPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
  },
  recText: {
    color: colors.onPrimaryLight,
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
