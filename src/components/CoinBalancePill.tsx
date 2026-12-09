import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { colors, radii, space, typography } from '../theme/tokens';

type Props = {
  balance: number;
  onPress?: () => void;
  variant?: 'header' | 'compact';
};

export function CoinBalancePill({
  balance,
  onPress,
  variant = 'header',
}: Props) {
  const isCompact = variant === 'compact';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        isCompact
          ? `${balance} coins, top up`
          : `${balance} coins, tap to recharge`
      }
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        isCompact ? styles.compact : styles.header,
        pressed && styles.pressed,
      ]}>
      <MaterialIcons
        name="monetization-on"
        size={isCompact ? 14 : 18}
        color={colors.primaryDark}
      />
      <Text
        style={[
          isCompact ? typography.labelSm : typography.labelMd,
          styles.amount,
        ]}>
        {balance}
      </Text>
      {isCompact ? (
        <Text style={[typography.labelSm, styles.topUpText]}>Top up</Text>
      ) : (
        <View style={styles.plusWrap}>
          <Feather name="plus-circle" size={16} color={colors.onSurface} />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
  },
  header: {
    minHeight: 40,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  compact: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    gap: space.xs,
  },
  pressed: {
    backgroundColor: colors.primary,
  },
  amount: {
    color: colors.onPrimaryLight,
    fontVariant: ['tabular-nums'],
  },
  topUpText: {
    color: colors.onPrimaryLight,
  },
  plusWrap: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
