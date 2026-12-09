import React from 'react';
import { Pressable } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { colors } from '../theme/tokens';

type Props = {
  size?: number;
  onPress?: () => void;
};

export function VerifiedBadge({ size = 16, onPress }: Props) {
  const icon = (
    <MaterialIcons
      name="verified"
      size={size}
      color={colors.verified}
      accessibilityLabel="Verified creator"
    />
  );

  if (!onPress) {
    return icon;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="About verified creators"
      hitSlop={8}
      onPress={onPress}>
      {icon}
    </Pressable>
  );
}
