import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import type { WalletTransaction } from '../../context/WalletContext';
import { colors, radii, space, typography } from '../../theme/tokens';

function categoryIcon(category: WalletTransaction['category']): string {
  switch (category) {
    case 'purchases':
      return 'add-card';
    case 'photos':
      return 'photo-camera';
    case 'refunds':
      return 'replay';
    case 'voice':
      return 'call';
    case 'video':
      return 'videocam';
    default:
      return 'chat-bubble';
  }
}

type Props = {
  transaction: WalletTransaction;
  showDatePrefix?: boolean;
  onPress: () => void;
};

/** Shared wallet transaction row showing service icon/avatar, timestamp, and credit/debit delta. */
export function TransactionRow({
  transaction,
  showDatePrefix = false,
  onPress,
}: Props) {
  const isCredit = transaction.coinsDelta > 0;
  const formattedDelta = `${
    isCredit ? '+' : '−'
  }${Math.abs(transaction.coinsDelta).toLocaleString('en-IN')} coins`;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={transaction.title}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
      <View style={styles.left}>
        {transaction.creatorAvatarUri ? (
          <Image
            source={{ uri: transaction.creatorAvatarUri }}
            style={styles.avatar}
            resizeMode="cover"
          />
        ) : (
          <View
            style={[
              styles.iconCircle,
              transaction.category === 'purchases'
                ? styles.iconCircleHoney
                : styles.iconCircleNeutral,
            ]}>
            <MaterialIcons
              name={categoryIcon(transaction.category)}
              size={20}
              color={
                transaction.category === 'purchases'
                  ? colors.onPrimaryLight
                  : colors.onSurfaceSecondary
              }
            />
          </View>
        )}

        <View style={styles.meta}>
          <Text numberOfLines={1} style={[typography.labelMd, styles.title]}>
            {transaction.title}
          </Text>
          <Text numberOfLines={1} style={[typography.bodySm, styles.subtitle]}>
            {showDatePrefix ? transaction.timeLabel : transaction.subtitle}
          </Text>
        </View>
      </View>

      {isCredit ? (
        <View style={styles.creditPill}>
          <Text style={[typography.labelSm, styles.creditText]}>
            {formattedDelta}
          </Text>
        </View>
      ) : (
        <Text style={[typography.labelMd, styles.debitText]}>
          {formattedDelta}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: space.md,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  rowPressed: {
    backgroundColor: colors.surfaceSecondary,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    minWidth: 0,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceSecondary,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircleHoney: {
    backgroundColor: colors.primaryLight,
  },
  iconCircleNeutral: {
    backgroundColor: colors.surfaceSecondary,
  },
  meta: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  title: {
    color: colors.onSurface,
  },
  subtitle: {
    color: colors.onSurfaceVariant,
    fontVariant: ['tabular-nums'],
  },
  creditPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.success,
  },
  creditText: {
    color: colors.onSuccess,
    fontVariant: ['tabular-nums'],
  },
  debitText: {
    color: colors.onSurface,
    fontVariant: ['tabular-nums'],
  },
});
