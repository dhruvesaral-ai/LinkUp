import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { StickerCard } from './StickerCard';
import { colors, space, type } from '../theme/tokens';
import { Gender } from '../types';

type Props = {
  label: string;
  value: Gender;
  selected: boolean;
  onSelect: (value: Gender) => void;
  tilt?: number;
  fill?: 'paper' | 'accent' | 'lime' | 'ink';
};

export function GenderOption({
  label,
  value,
  selected,
  onSelect,
  tilt = 0,
  fill = 'paper',
}: Props) {
  return (
    <View style={styles.wrap}>
      <StickerCard
        fill={selected ? 'accent' : fill}
        tilt={tilt}
        onPress={() => onSelect(value)}
        accessibilityLabel={label}
        style={selected ? {...styles.card, ...styles.selected} : styles.card}>
        <Text style={[styles.label, selected && styles.labelSelected]}>
          {label}
        </Text>
      </StickerCard>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    minWidth: '46%',
  },
  card: {
    minHeight: 72,
    justifyContent: 'center',
  },
  selected: {
    borderColor: colors.ink,
  },
  label: {
    fontFamily: type.display,
    fontSize: 18,
    color: colors.ink,
    textAlign: 'center',
  },
  labelSelected: {
    color: colors.accentInk,
  },
});
