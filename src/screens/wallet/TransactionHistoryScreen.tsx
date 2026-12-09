import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { FilterChip } from '../../components/FilterChip';
import { IconCircleButton } from '../../components/IconCircleButton';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { SoftButton } from '../../components/SoftButton';
import { TransactionRow } from '../../components/wallet/TransactionRow';
import {
  type TransactionCategory,
  useWallet,
  type WalletTransaction,
} from '../../context/WalletContext';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

const coinIllustration = require('../../../assets/illustrations/coin-topup-illustration.png');

type Props = NativeStackScreenProps<RootStackParamList, 'TransactionHistory'>;
type FilterKey = 'all' | TransactionCategory;

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'purchases', label: 'Purchases' },
  { key: 'chats', label: 'Chats' },
  { key: 'voice', label: 'Voice calls' },
  { key: 'video', label: 'Video calls' },
  { key: 'photos', label: 'Photos' },
  { key: 'refunds', label: 'Refunds' },
];

const DATE_GROUP_ORDER: WalletTransaction['dateGroup'][] = [
  'Today',
  'Yesterday',
  'Earlier',
];

/** Filterable, date-grouped transaction ledger with minimal empty state. */
export function TransactionHistoryScreen({ navigation, route }: Props) {
  const { transactions } = useWallet();
  const [filter, setFilter] = useState<FilterKey>('all');
  const [previewEmpty, setPreviewEmpty] = useState(
    Boolean(route.params?.initialEmpty),
  );

  const visibleTransactions = useMemo(() => {
    if (previewEmpty) return [];
    if (filter === 'all') return transactions;
    return transactions.filter(item => item.category === filter);
  }, [filter, previewEmpty, transactions]);

  const grouped = useMemo(
    () =>
      DATE_GROUP_ORDER.map(dateGroup => ({
        dateGroup,
        items: visibleTransactions.filter(item => item.dateGroup === dateGroup),
      })).filter(group => group.items.length > 0),
    [visibleTransactions],
  );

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
            accessibilityLabel="Back to My Wallet"
            onPress={() => navigation.goBack()}
          />
          <Text style={[typography.headlineMd, styles.headerTitle]}>
            Transactions
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => setPreviewEmpty(prev => !prev)}
          style={styles.emptyToggle}>
          <Text style={[typography.labelSm, styles.emptyToggleText]}>
            {previewEmpty ? 'Show items' : 'Empty state'}
          </Text>
        </Pressable>
      </View>

      {grouped.length === 0 ? (
        <View style={styles.emptyWrap}>
          <View style={styles.emptyCoinCircle}>
            <Image
              source={coinIllustration}
              style={styles.emptyCoinImg}
              resizeMode="contain"
            />
          </View>
          <View style={styles.emptyCopy}>
            <Text style={[typography.headlineMd, styles.emptyHeadline]}>
              Nothing here yet.
            </Text>
            <Text style={[typography.bodyMd, styles.emptySupporting]}>
              Your coin purchases and conversations will appear here.
            </Text>
          </View>
          <View style={styles.emptyBtnWrap}>
            <SoftButton
              label="Get More Coins"
              variant="primary"
              onPress={() => navigation.navigate('BuyCoins')}
            />
          </View>
        </View>
      ) : (
        <>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}
            style={styles.chipsScroll}>
            {FILTERS.map(item => (
              <FilterChip
                key={item.key}
                label={item.label}
                active={filter === item.key}
                onPress={() => setFilter(item.key)}
              />
            ))}
          </ScrollView>

          <ScrollView
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}>
            {grouped.map(group => (
              <View key={group.dateGroup} style={styles.group}>
                <Text style={[typography.labelMd, styles.groupTitle]}>
                  {group.dateGroup}
                </Text>
                <View style={styles.groupCard}>
                  {group.items.map((txn, idx) => (
                    <React.Fragment key={txn.id}>
                      {idx > 0 ? <View style={styles.divider} /> : null}
                      <TransactionRow
                        transaction={txn}
                        onPress={() => openTransaction(txn)}
                      />
                    </React.Fragment>
                  ))}
                </View>
              </View>
            ))}
          </ScrollView>
        </>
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
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerTitle: {
    color: colors.onSurface,
  },
  emptyToggle: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyToggleText: {
    color: colors.onSurface,
  },
  chipsScroll: {
    flexGrow: 0,
  },
  chipsRow: {
    paddingHorizontal: space.pageMargin,
    paddingTop: space.md,
    paddingBottom: space.sm,
    gap: 8,
  },
  listContent: {
    paddingHorizontal: space.pageMargin,
    paddingTop: space.sm,
    paddingBottom: space.xl,
    gap: 20,
  },
  group: {
    gap: 10,
  },
  groupTitle: {
    color: colors.onSurfaceVariant,
  },
  groupCard: {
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
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.pageMargin,
    gap: 20,
  },
  emptyCoinCircle: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  emptyCoinImg: {
    width: 84,
    height: 84,
  },
  emptyCopy: {
    maxWidth: 280,
    alignItems: 'center',
    gap: 6,
  },
  emptyHeadline: {
    color: colors.onSurface,
    textAlign: 'center',
  },
  emptySupporting: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  emptyBtnWrap: {
    width: '100%',
    maxWidth: 260,
  },
});
