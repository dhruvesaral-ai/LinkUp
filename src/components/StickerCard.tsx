import React, { PropsWithChildren } from 'react';
import { Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { colors, motion, radii, shadow, space } from '../theme/tokens';

type Props = PropsWithChildren<{
  onPress?: () => void;
  tilt?: number;
  fill?: 'paper' | 'accent' | 'lime' | 'ink' | 'pink';
  style?: ViewStyle;
  accessibilityLabel?: string;
}>;

const fillMap = {
  paper: colors.paper3,
  accent: colors.accent,
  lime: colors.accent2,
  ink: colors.ink,
  pink: colors.pink,
} as const;

export function StickerCard({
  children,
  onPress,
  tilt = 0,
  fill = 'paper',
  style,
  accessibilityLabel,
}: Props) {
  const lift = useSharedValue(0);

  const animated = useAnimatedStyle(() => ({
    transform: [
      { rotate: `${tilt}deg` },
      { translateY: -lift.value },
    ],
  }));

  const inner = (
    <Animated.View
      style={[
        styles.card,
        { backgroundColor: fillMap[fill] },
        animated,
        style,
      ]}>
      {children}
    </Animated.View>
  );

  if (!onPress) {
    return inner;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPressIn={() => {
        lift.value = withTiming(0, { duration: motion.micro });
      }}
      onPressOut={() => {
        lift.value = withTiming(2, { duration: motion.micro });
      }}
      onPress={onPress}
      style={styles.hit}>
      {inner}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hit: {
    minHeight: 44,
  },
  card: {
    borderRadius: radii.card,
    borderWidth: 6,
    borderColor: colors.white,
    padding: space.md,
    ...shadow.card,
  },
});