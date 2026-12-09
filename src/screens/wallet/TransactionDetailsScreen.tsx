import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { IconCircleButton } from '../../components/IconCircleButton';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { VerifiedBadge } from '../../components/VerifiedBadge';
import { useWallet } from '../../context/WalletContext';
import { formatInrAmount } from '../../data/coinPackages';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

const coinIllustration = require('../../../assets/illustrations/coin-topup-illustration.png');

type Props = NativeStackScreenProps<RootStackParamList, 'TransactionDetails'>;

/** Receipt-style screen showing full breakdown for coin purchases or paid interactions. */
export function TransactionDetailsScreen({ navigation, route }: Props) {
  const { transactions, findTransaction } = useWallet();
  const txn = findTransaction(route.params.transactionId) ?? transactions[0];
  const isCredit = txn.coinsDelta > 0;
  const formattedDelta = `${
    isCredit ? '+' : '−'
  }${Math.abs(txn.coinsDelta).toLocaleString('en-IN')} coins`;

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
        <Text style={[typography.headlineMd, styles.headerTitle]}>Receipt</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          {txn.creatorAvatarUri ? (
            <Image
              source={{ uri: txn.creatorAvatarUri }}
              style={styles.avatar}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.coinCircle}>
              <Image
                source={coinIllustration}
                style={styles.coinImg}
                resizeMode="contain"
              />
            </View>
          )}

          <View style={styles.heroCopy}>
            <View style={styles.titleRow}>
              <Text style={[typography.titleLg, styles.heroTitle]}>
                {txn.title}
              </Text>
              {txn.creatorVerified ? <VerifiedBadge size={18} /> : null}
            </View>
            <Text style={[typography.displayLg, styles.heroAmount]}>
              {formattedDelta}
            </Text>
          </View>

          <View style={styles.statusPill}>
            <Text style={[typography.labelSm, styles.statusText]}>
              {txn.status}
            </Text>
          </View>
        </View>

        <View style={styles.detailsCard}>
          <ReceiptRow label="Transaction ID" value={txn.id} />
          <ReceiptRow label="Date & time" value={txn.timeLabel} />
          <ReceiptRow label="Service used" value={txn.serviceLabel} />
          {txn.creatorName ? (
            <ReceiptRow label="Creator" value={txn.creatorName} />
          ) : null}
          {txn.durationLabel ? (
            <ReceiptRow label="Call duration" value={txn.durationLabel} />
          ) : null}
          {txn.rateLabel ? (
            <ReceiptRow label="Rate charged" value={txn.rateLabel} />
          ) : null}
          {txn.paymentMethod ? (
            <ReceiptRow label="Payment method" value={txn.paymentMethod} />
          ) : null}
          <ReceiptRow label="Total coins" value={formattedDelta} />
          {txn.paymentAmountInr !== undefined ? (
            <ReceiptRow
              label="Payment amount"
              value={`${formatInrAmount(txn.paymentAmountInr)}.00`}
              last
            />
          ) : (
            <ReceiptRow label="Status" value={txn.status} last />
          )}
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Report an Issue"
          onPress={() =>
            navigation.navigate('PaymentSupport', {
              selectedTransactionId: txn.id,
            })
          }
          style={({ pressed }) => [
            styles.reportBtn,
            pressed && styles.reportBtnPressed,
          ]}>
          <MaterialIcons name="flag" size={20} color={colors.onSurface} />
          <Text style={[typography.labelLg, styles.reportText]}>
            Report an Issue
          </Text>
        </Pressable>
      </ScrollView>
    </ScreenSafeArea>
  );
}

function ReceiptRow({
  label,
  value,
  last = false,
}: {
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <View style={[styles.receiptRow, !last && styles.receiptRowBorder]}>
      <Text style={[typography.bodyMd, styles.receiptLabel]}>{label}</Text>
      <Text style={[typography.labelMd, styles.receiptValue]}>{value}</Text>
    </View>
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
    gap: 20,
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
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceSecondary,
  },
  coinCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  coinImg: {
    width: 52,
    height: 52,
  },
  heroCopy: {
    alignItems: 'center',
    gap: 4,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heroTitle: {
    color: colors.onSurface,
    textAlign: 'center',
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
  detailsCard: {
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  receiptRow: {
    paddingHorizontal: space.md,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  receiptRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  receiptLabel: {
    color: colors.onSurfaceVariant,
  },
  receiptValue: {
    color: colors.onSurface,
    fontVariant: ['tabular-nums'],
  },
  reportBtn: {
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
  reportBtnPressed: {
    backgroundColor: colors.surfaceSecondary,
  },
  reportText: {
    color: colors.onSurface,
  },
});
