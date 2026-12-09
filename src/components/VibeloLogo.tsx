import React from 'react';
import { Image, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { colors, fontFamily, space } from '../theme/tokens';

const fullLogoSource = require('../../assets/brand/Vibelo Heart Chat Logo.png');
const markSource = require('../../assets/brand/vibelo-mark.png');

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
    return (
      <View
        style={[styles.row, style]}
        accessibilityRole="header"
        accessible
        accessibilityLabel="vibelo.">
        <Image
          source={markSource}
          style={styles.mark}
          resizeMode="contain"
        />
        <Text style={styles.wordmark}>
          vibelo<Text style={styles.dot}>.</Text>
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.stack, style]} accessibilityRole="image">
      <Image
        source={fullLogoSource}
        accessible
        accessibilityLabel="vibelo."
        style={{ width, height: Math.round(width * 0.67) }}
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
    minHeight: 40,
  },
  mark: {
    width: 28,
    height: 28,
  },
  wordmark: {
    fontFamily: fontFamily.bold,
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.5,
    color: colors.onSurface,
  },
  dot: {
    color: colors.primaryDark,
  },
});
