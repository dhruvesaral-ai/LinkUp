import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { IconCircleButton } from '../../components/IconCircleButton';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { useWallet } from '../../context/WalletContext';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'RefundDetails'>;

/** Detailed view of a coin refund transaction and updated wallet balance. */
export function RefundDetailsScreen({ navigation, route }: Props) {
  const { balance, transactions, findTransaction } = useWallet();
  const txn =
    findTransaction(route.params.transactionId) ??
    transactions.find(item => item.category === 'refunds') ??
    transactions[0];

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}>
      <View style={styles.header}>
        <IconCircleButton
          icon="arrow-left"
          accessibilityLabel="Back to Transactions"
          onPress={() => navigation.goBack()}
        />
        <Text style={[typography.headlineMd, styles.headerTitle]}>
          Refund details
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <View style={styles.replayCircle}>
            <MaterialIcons
              name="replay"
              size={28}
              color={colors.onPrimaryLight}
            />
          </View>
          <View style={styles.heroCopy}>
            <Text style={[typography.titleMd, styles.heroTitle]}>
              Coins refunded to wallet
            </Text>
            <Text style={[typography.displayLg, styles.heroAmount]}>
              +{Math.abs(txn.coinsDelta).toLocaleString('en-IN')} coins
            </Text>
          </View>
          <View style={styles.statusPill}>
            <Text style={[typography.labelSm, styles.statusText]}>
              Credited
            </Text>
          </View>
        </View>

        <View style={styles.reasonCard}>
          <Text style={[typography.labelMd, styles.reasonTitle]}>
            Refund reason
          </Text>
          <Text style={[typography.bodyMd, styles.reasonBody]}>
            {txn.refundReason ??
              'Voice call disconnected early due to a network drop before the minute completed.'}
          </Text>
        </View>

        <View style={styles.detailsCard}>
          <View style={[styles.row, styles.rowBorder]}>
            <Text style={[typography.bodyMd, styles.label]}>
              Original transaction
            </Text>
            <Text style={[typography.labelMd, styles.value]}>
              {txn.originalTransactionId ?? txn.id}
            </Text>
          </View>
          <View style={[styles.row, styles.rowBorder]}>
            <Text style={[typography.bodyMd, styles.label]}>
              Coins refunded
            </Text>
            <Text style={[typography.labelMd, styles.value]}>
              +{Math.abs(txn.coinsDelta).toLocaleString('en-IN')} coins
            </Text>
          </View>
          <View style={[styles.row, styles.rowBorder]}>
            <Text style={[typography.bodyMd, styles.label]}>Refund date</Text>
            <Text style={[typography.labelMd, styles.value]}>
              {txn.timeLabel}
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={[typography.bodyMd, styles.label]}>
              Updated wallet balance
            </Text>
            <Text style={[typography.labelMd, styles.value]}>
              {balance.toLocaleString('en-IN')} coins
            </Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() =>
            navigation.navigate('PaymentSupport', {
              selectedTransactionId: txn.id,
            })
          }
          style={({ pressed }) => [
            styles.supportBtn,
            pressed && styles.supportBtnPressed,
          ]}>
          <MaterialIcons
            name="support-agent"
            size={20}
            color={colors.onSurface}
          />
          <Text style={[typography.labelLg, styles.supportText]}>
            Need help with this refund?
          </Text>
        </Pressable>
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
    gap: 12,
    paddingHorizontal: space.pageMargin,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    color: colors.onSurface,
  },
  content: {
    paddingHorizontal: space.pageMargin,
    paddingTop: space.lg,
    paddingBottom: space.xl,
    gap: space.section,
  },
  heroCard: {
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
    alignItems: 'center',
    gap: 12,
  },
  replayCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCopy: {
    alignItems: 'center',
    gap: 4,
  },
  heroTitle: {
    color: colors.onSurface,
  },
  heroAmount: {
    color: colors.onSurface,
    fontVariant: ['tabular-nums'],
  },
  statusPill: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.success,
  },
  statusText: {
    color: colors.onSuccess,
  },
  reasonCard: {
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceSecondary,
    paddingHorizontal: space.md,
    paddingVertical: 14,
    gap: 4,
  },
  reasonTitle: {
    color: colors.onSurfaceSecondary,
  },
  reasonBody: {
    color: colors.onSurfaceSecondary,
  },
  detailsCard: {
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  row: {
    paddingHorizontal: space.md,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  label: {
    color: colors.onSurfaceVariant,
  },
  value: {
    color: colors.onSurface,
    fontVariant: ['tabular-nums'],
  },
  supportBtn: {
    width: '100%',
    minHeight: 52,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: space.lg,
    paddingVertical: 12,
  },
  supportBtnPressed: {
    backgroundColor: colors.surfaceSecondary,
  },
  supportText: {
    color: colors.onSurface,
  },
});
