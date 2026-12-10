import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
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
import { TransactionRow } from '../../components/wallet/TransactionRow';
import { useWallet, type WalletTransaction } from '../../context/WalletContext';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

const coinIllustration = require('../../../assets/illustrations/coin-topup-illustration.png');

type Props = NativeStackScreenProps<RootStackParamList, 'MyWallet'>;

/** Minimal soft-honey wallet overview with live balance, quick top-up, recent activity, and support links. */
export function MyWalletScreen({ navigation }: Props) {
  const { balance, transactions, testWallet } = useWallet();
  const recent = transactions.slice(0, 3);

  const openTransaction = (txn: WalletTransaction) => {
    if (txn.category === 'refunds') {
      navigation.navigate('RefundDetails', { transactionId: txn.id });
      return;
    }
    navigation.navigate('TransactionDetails', { transactionId: txn.id });
  };

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <IconCircleButton
            icon="arrow-left"
            accessibilityLabel="Back"
            onPress={() => navigation.goBack()}
          />
          <Text style={[typography.headlineMd, styles.headerTitle]}>
            My wallet
          </Text>
        </View>

        <IconCircleButton
          icon="help-circle"
          accessibilityLabel="How coins work"
          onPress={() => navigation.navigate('HowCoinsWork')}
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        {/* Soft Honey Balance Card */}
        <View style={styles.balanceCard}>
          <View style={styles.balanceTop}>
            <View style={styles.balanceCopy}>
              <Text style={[typography.labelMd, styles.balanceLabel]}>
                Available balance
              </Text>
              <View style={styles.balanceRow}>
                <Text style={[typography.displayLg, styles.balanceNumber]}>
                  {balance.toLocaleString('en-IN')}
                </Text>
                {testWallet && testWallet.testBalance > 0 && (
                  <Text style={[typography.bodySm, styles.balanceLabel]}>
                    {testWallet.testBalance.toLocaleString('en-IN')} test coins
                  </Text>
                )}
                <Text style={[typography.titleMd, styles.balanceUnit]}>
                  coins
                </Text>
              </View>
            </View>

            <View style={styles.coinBadge}>
              <Image
                source={coinIllustration}
                style={styles.coinImg}
                resizeMode="contain"
              />
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Get more coins"
            onPress={() => navigation.navigate('BuyCoins')}
            style={({ pressed }) => [
              styles.getCoinsBtn,
              pressed && styles.getCoinsBtnPressed,
            ]}>
            <MaterialIcons
              name="add-circle"
              size={20}
              color={colors.onSurface}
            />
            <Text style={[typography.labelLg, styles.getCoinsText]}>
              Get more coins
            </Text>
          </Pressable>
        </View>

        {/* Recent Transactions */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[typography.titleMd, styles.sectionTitle]}>
              Recent activity
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.navigate('TransactionHistory')}>
              <Text style={[typography.labelMd, styles.viewAllText]}>
                View All Transactions
              </Text>
            </Pressable>
          </View>

          <View style={styles.cardGroup}>
            {recent.map((txn, idx) => (
              <React.Fragment key={txn.id}>
                {idx > 0 ? <View style={styles.divider} /> : null}
                <TransactionRow
                  transaction={txn}
                  showDatePrefix
                  onPress={() => openTransaction(txn)}
                />
              </React.Fragment>
            ))}
          </View>
        </View>

        {/* Helpful Links */}
        <View style={styles.cardGroup}>
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate('HowCoinsWork')}
            style={({ pressed }) => [
              styles.linkRow,
              pressed && styles.linkRowPressed,
            ]}>
            <View style={styles.linkLeft}>
              <MaterialIcons
                name="info-outline"
                size={20}
                color={colors.onSurfaceVariant}
              />
              <Text style={[typography.labelMd, styles.linkLabel]}>
                How coins work
              </Text>
            </View>
            <MaterialIcons
              name="chevron-right"
              size={20}
              color={colors.onSurfaceVariant}
            />
          </Pressable>

          <View style={styles.divider} />

          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate('PaymentSupport')}
            style={({ pressed }) => [
              styles.linkRow,
              pressed && styles.linkRowPressed,
            ]}>
            <View style={styles.linkLeft}>
              <MaterialIcons
                name="support-agent"
                size={20}
                color={colors.onSurfaceVariant}
              />
              <Text style={[typography.labelMd, styles.linkLabel]}>
                Help and support
              </Text>
            </View>
            <MaterialIcons
              name="chevron-right"
              size={20}
              color={colors.onSurfaceVariant}
            />
          </Pressable>
        </View>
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
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerTitle: {
    color: colors.onSurface,
  },
  content: {
    paddingHorizontal: space.pageMargin,
    paddingTop: space.md,
    paddingBottom: space.xl,
    gap: space.section,
  },
  balanceCard: {
    borderRadius: radii.xl,
    backgroundColor: colors.primary,
    borderWidth: 1,
    borderColor: colors.primaryDark,
    padding: 20,
    gap: space.md,
  },
  balanceTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  balanceCopy: {
    gap: 4,
  },
  balanceLabel: {
    color: colors.onPrimary,
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  balanceNumber: {
    color: colors.onPrimary,
    fontVariant: ['tabular-nums'],
  },
  balanceUnit: {
    color: colors.onPrimary,
  },
  coinBadge: {
    width: 64,
    height: 64,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  coinImg: {
    width: 54,
    height: 54,
  },
  getCoinsBtn: {
    minHeight: 48,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: space.lg,
    paddingVertical: 10,
  },
  getCoinsBtnPressed: {
    backgroundColor: colors.primaryLight,
  },
  getCoinsText: {
    color: colors.onSurface,
  },
  section: {
    gap: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    color: colors.onSurface,
  },
  viewAllText: {
    color: colors.onSurfaceVariant,
  },
  cardGroup: {
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  linkRow: {
    minHeight: 52,
    paddingHorizontal: space.md,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  linkRowPressed: {
    backgroundColor: colors.surfaceSecondary,
  },
  linkLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  linkLabel: {
    color: colors.onSurface,
  },
});
