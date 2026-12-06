import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { colors, type } from '../theme/tokens';

type Props = {
  name: string;
  size?: number;
  imageUri?: string;
};

export function AvatarBubble({ name, size = 48, imageUri }: Props) {
  const initial = name.trim().charAt(0).toUpperCase() || '?';
  const radius = size / 2;

  return (
    <View
      style={[
        styles.bubble,
        {
          width: size,
          height: size,
          borderRadius: radius,
        },
      ]}
      accessibilityLabel={`${name} avatar`}>
      {imageUri ? (
        <Image
          source={{ uri: imageUri }}
          style={{ width: size, height: size, borderRadius: radius }}
          accessibilityIgnoresInvertColors
        />
      ) : (
        <Text style={[styles.letter, { fontSize: size * 0.42 }]}>{initial}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    backgroundColor: colors.accent2,
    borderWidth: 4,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  letter: {
    fontFamily: type.display,
    color: colors.ink,
  },
});