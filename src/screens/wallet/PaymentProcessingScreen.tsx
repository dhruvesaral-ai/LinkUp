import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useRef } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { useWallet } from '../../context/WalletContext';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

const coinIllustration = require('../../../assets/illustrations/coin-topup-illustration.png');

type Props = NativeStackScreenProps<RootStackParamList, 'PaymentProcessing'>;

/** Minimal verification screen locking duplicate submissions while store purchase settles. */
export function PaymentProcessingScreen({ navigation, route }: Props) {
  const { selectedPackage } = route.params;
  const { recordPurchase } = useWallet();
  const settledRef = useRef(false);

  const settleSuccess = useCallback(() => {
    if (settledRef.current) return;
    settledRef.current = true;
    const txn = recordPurchase(selectedPackage);
    navigation.replace('PaymentSuccessful', {
      coinsPurchased: selectedPackage.coins,
      transactionId: txn.id,
    });
  }, [navigation, recordPurchase, selectedPackage]);

  const settlePending = useCallback(() => {
    if (settledRef.current) return;
    settledRef.current = true;
    navigation.replace('PaymentPending', {
      selectedPackage,
      referenceId: `VBL-2026-${Date.now().toString().slice(-5)}`,
    });
  }, [navigation, selectedPackage]);

  const settleFailed = useCallback(() => {
    if (settledRef.current) return;
    settledRef.current = true;
    navigation.replace('PaymentFailed', { selectedPackage });
  }, [navigation, selectedPackage]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    const timer = setTimeout(settleSuccess, 1800);
    return () => {
      sub.remove();
      clearTimeout(timer);
    };
  }, [settleSuccess]);

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}>
      <View />

      <View style={styles.center}>
        <View style={styles.coinSpinnerWrap}>
          <ActivityIndicator
            size="large"
            color={colors.primaryDark}
            style={styles.spinner}
          />
          <View style={styles.coinInner}>
            <Image
              source={coinIllustration}
              style={styles.coinImg}
              resizeMode="contain"
            />
          </View>
        </View>

        <View style={styles.copy}>
          <Text style={[typography.headlineMd, styles.headline]}>
            Processing your purchase
          </Text>
          <Text style={[typography.bodyMd, styles.supporting]}>
            We&apos;re verifying your payment. Please keep this screen
            open—don&apos;t press back or retry.
          </Text>
        </View>
      </View>

      <View style={styles.previewFooter}>
        <Pressable
          accessibilityRole="button"
          onPress={settleSuccess}
          style={styles.simPillPrimary}>
          <Text style={[typography.labelSm, styles.simTextPrimary]}>
            Success state
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={settlePending}
          style={styles.simPill}>
          <Text style={[typography.labelSm, styles.simText]}>Pending</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={settleFailed}
          style={styles.simPill}>
          <Text style={[typography.labelSm, styles.simText]}>Failed</Text>
        </Pressable>
      </View>
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surface,
    paddingHorizontal: space.pageMargin,
    paddingVertical: 40,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  center: {
    alignItems: 'center',
    gap: space.lg,
  },
  coinSpinnerWrap: {
    width: 128,
    height: 128,
    borderRadius: 64,
    borderWidth: 2,
    borderColor: colors.primaryLight,
    backgroundColor: colors.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spinner: {
    position: 'absolute',
    top: -10,
  },
  coinInner: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  coinImg: {
    width: 72,
    height: 72,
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
  previewFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  simPillPrimary: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
  },
  simTextPrimary: {
    color: colors.onPrimaryLight,
  },
  simPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  simText: {
    color: colors.onSurfaceVariant,
  },
});
