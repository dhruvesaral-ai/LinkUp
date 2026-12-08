import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { ForegroundBanner } from '../services/notification.service';
import { colors, radii, shadow, space, type } from '../theme/tokens';

type Props = {
  banner: ForegroundBanner | null;
  onPress: (banner: ForegroundBanner) => void;
  onDismiss: () => void;
};

export function NotificationBanner({ banner, onPress, onDismiss }: Props) {
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!banner) return;
    const timer = setTimeout(onDismiss, 4500);
    return () => clearTimeout(timer);
  }, [banner, onDismiss]);

  if (!banner) return null;

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrapper, { top: insets.top + space.sm }]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${banner.title}: ${banner.body}`}
        onPress={() => onPress(banner)}
        style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      >
        <View style={styles.dot} />
        <View style={styles.copy}>
          <Text numberOfLines={1} style={styles.title}>
            {banner.title}
          </Text>
          <Text numberOfLines={2} style={styles.body}>
            {banner.body}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dismiss notification"
          hitSlop={8}
          onPress={onDismiss}
          style={styles.close}
        >
          <Text style={styles.closeText}>×</Text>
        </Pressable>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: space.md,
    right: space.md,
    zIndex: 100,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    backgroundColor: colors.paper3,
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: radii.card,
    paddingHorizontal: space.md,
    paddingVertical: space.sm + 2,
    ...shadow.card,
  },
  pressed: {
    transform: [{ translateY: 2 }],
    ...shadow.press,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.accent2,
    borderWidth: 1.5,
    borderColor: colors.ink,
  },
  copy: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontFamily: type.display,
    fontSize: 14,
    color: colors.ink,
  },
  body: {
    fontFamily: type.body,
    fontSize: 14,
    color: colors.ink2,
  },
  close: {
    paddingHorizontal: space.xs,
  },
  closeText: {
    fontFamily: type.body,
    fontSize: 20,
    lineHeight: 20,
    color: colors.muted,
  },
});
