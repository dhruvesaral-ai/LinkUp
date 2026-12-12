import React, { useEffect } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import type {
  BannerVariant,
  ForegroundBanner,
} from '../services/notification.service';
import { colors, radii, space, typography } from '../theme/tokens';

type Props = {
  banner: ForegroundBanner | null;
  onPress: (banner: ForegroundBanner) => void;
  onDismiss: () => void;
};

function defaultActionLabel(variant: BannerVariant): string | null {
  switch (variant) {
    case 'message':
      return 'Reply';
    case 'incoming_call':
      return 'Answer';
    case 'creator_online':
      return 'View';
    case 'coins_credited':
      return 'Wallet';
    default:
      return null;
  }
}

/** Unobtrusive Soft Honey top in-app notification banner supporting all 5 Phase 7 variants. */
export function NotificationBanner({ banner, onPress, onDismiss }: Props) {
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!banner) return;
    const timer = setTimeout(
      onDismiss,
      banner.variant === 'incoming_call'
        ? Math.max(0, Date.parse(banner.call.expiresAt) - Date.now())
        : 4500,
    );
    return () => clearTimeout(timer);
  }, [banner, onDismiss]);

  if (!banner) return null;

  const variant: BannerVariant = banner.variant ?? 'message';
  const isIncoming = variant === 'incoming_call';
  const isRestored = variant === 'connection_restored';
  const actionLabel = banner.actionLabel ?? defaultActionLabel(variant);

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrapper, { top: insets.top + space.sm }]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${banner.title}: ${banner.body}`}
        onPress={() => onPress(banner)}
        style={({ pressed }) => [
          styles.card,
          isIncoming && styles.cardIncoming,
          isRestored && styles.cardMuted,
          pressed && styles.cardPressed,
        ]}
      >
        <View style={styles.left}>
          {banner.avatarUri ? (
            <View style={styles.avatarWrap}>
              <Image
                source={{ uri: banner.avatarUri }}
                style={styles.avatar}
                resizeMode="cover"
              />
              {variant === 'creator_online' ? (
                <View style={styles.onlineDot} />
              ) : null}
            </View>
          ) : (
            <View
              style={[
                styles.iconCircle,
                variant === 'coins_credited' ||
                variant === 'connection_restored'
                  ? styles.iconCircleSuccess
                  : styles.iconCircleHoney,
              ]}
            >
              <MaterialIcons
                name={
                  variant === 'connection_restored'
                    ? 'wifi'
                    : variant === 'coins_credited'
                    ? 'check-circle'
                    : isIncoming
                    ? banner.variant === 'incoming_call' &&
                      banner.call.mode === 'video'
                      ? 'videocam'
                      : 'call'
                    : 'notifications-active'
                }
                size={20}
                color={
                  variant === 'coins_credited' ||
                  variant === 'connection_restored'
                    ? colors.onSuccess
                    : colors.onPrimaryLight
                }
              />
            </View>
          )}

          <View style={styles.copy}>
            <Text
              numberOfLines={1}
              style={[
                typography.labelMd,
                isIncoming ? styles.titleIncoming : styles.titleDefault,
              ]}
            >
              {banner.title}
            </Text>
            <Text
              numberOfLines={2}
              style={[
                typography.bodySm,
                isIncoming ? styles.bodyIncoming : styles.bodyDefault,
              ]}
            >
              {banner.body}
            </Text>
          </View>
        </View>

        <View style={styles.rightActions}>
          {actionLabel ? (
            <View
              style={[
                styles.actionPill,
                isIncoming
                  ? styles.actionPillSuccess
                  : variant === 'message'
                  ? styles.actionPillPrimary
                  : styles.actionPillNeutral,
              ]}
            >
              <Text
                style={[
                  typography.labelSm,
                  isIncoming
                    ? styles.actionTextSuccess
                    : variant === 'message'
                    ? styles.actionTextPrimary
                    : styles.actionTextNeutral,
                ]}
              >
                {actionLabel}
              </Text>
            </View>
          ) : null}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Dismiss notification"
            hitSlop={8}
            onPress={onDismiss}
            style={styles.closeBtn}
          >
            <MaterialIcons
              name="close"
              size={16}
              color={colors.onSurfaceVariant}
            />
          </Pressable>
        </View>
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
    justifyContent: 'space-between',
    gap: 10,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.xl,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  cardIncoming: {
    backgroundColor: colors.primaryLight,
  },
  cardMuted: {
    backgroundColor: colors.surfaceSecondary,
  },
  cardPressed: {
    opacity: 0.94,
  },
  left: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minWidth: 0,
  },
  avatarWrap: {
    position: 'relative',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  onlineDot: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.success,
    borderWidth: 2,
    borderColor: colors.surfaceCard,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircleSuccess: {
    backgroundColor: colors.success,
  },
  iconCircleHoney: {
    backgroundColor: colors.primaryLight,
  },
  copy: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  titleDefault: {
    color: colors.onSurface,
  },
  titleIncoming: {
    color: colors.onPrimaryLight,
  },
  bodyDefault: {
    color: colors.onSurfaceVariant,
  },
  bodyIncoming: {
    color: colors.onPrimaryLight,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
  },
  actionPillPrimary: {
    backgroundColor: colors.primary,
  },
  actionPillSuccess: {
    backgroundColor: colors.success,
  },
  actionPillNeutral: {
    backgroundColor: colors.surfaceSecondary,
  },
  actionTextPrimary: {
    color: colors.onPrimary,
  },
  actionTextSuccess: {
    color: colors.onSuccess,
  },
  actionTextNeutral: {
    color: colors.onSurfaceSecondary,
  },
  closeBtn: {
    padding: 4,
  },
});
