import React from 'react';
import {
  Image,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { colors, space, type } from '../theme/tokens';

const logoSource = require('../../assets/brand/vibelo-logo.png');

type Props = {
  variant?: 'full' | 'compact';
  width?: number;
  style?: ViewStyle;
};

export function VibeloLogo({
  variant = 'full',
  width = 200,
  style,
}: Props) {
  if (variant === 'compact') {
    const mark = Math.round(width * 0.38);
    return (
      <View
        style={[styles.row, style]}
        accessibilityRole="header"
        accessible
        accessibilityLabel="Vibelo">
        <Image
          source={logoSource}
          style={{ width: mark, height: mark }}
          resizeMode="cover"
        />
        <Text style={styles.wordmark}>Vibelo</Text>
      </View>
    );
  }

  return (
    <View style={[styles.stack, style]} accessibilityRole="image">
      <Image
        source={logoSource}
        accessible
        accessibilityLabel="Vibelo"
        style={{ width, height: Math.round(width * 1.12) }}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  stack: {
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  wordmark: {
    fontFamily: type.display,
    fontSize: 20,
    color: colors.brand,
  },
});