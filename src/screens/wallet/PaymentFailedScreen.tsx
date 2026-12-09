import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { SoftButton } from '../../components/SoftButton';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'PaymentFailed'>;

/** Friendly payment failure state without scary technical codes. */
export function PaymentFailedScreen({ navigation }: Props) {
  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}>
      <View style={styles.center}>
        <View style={styles.errorOuter}>
          <View style={styles.errorInner}>
            <MaterialIcons
              name="error-outline"
              size={52}
              color={colors.error}
            />
          </View>
        </View>

        <View style={styles.copy}>
          <View style={styles.statusPill}>
            <Text style={[typography.labelSm, styles.statusText]}>
              Payment failed
            </Text>
          </View>
          <Text style={[typography.headlineLg, styles.headline]}>
            That didn&apos;t go through.
          </Text>
          <Text style={[typography.bodyMd, styles.supporting]}>
            We couldn&apos;t complete your coin purchase. No amount was
            charged, and you can try again anytime.
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        <SoftButton
          label="Try Again"
          variant="primary"
          onPress={() => navigation.goBack()}
        />
        <SoftButton
          label="Back to Wallet"
          variant="secondary"
          onPress={() => navigation.navigate('MyWallet')}
        />
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate('PaymentSupport')}
          style={styles.supportLink}>
          <Text style={[typography.labelMd, styles.supportText]}>
            Contact Support
          </Text>
        </Pressable>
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
  errorOuter: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorInner: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.surfaceSecondary,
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
    backgroundColor: colors.error,
  },
  statusText: {
    color: colors.onError,
  },
  headline: {
    color: colors.onSurface,
    textAlign: 'center',
  },
  supporting: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  footer: {
    gap: 10,
  },
  supportLink: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  supportText: {
    color: colors.onSurfaceVariant,
  },
});
