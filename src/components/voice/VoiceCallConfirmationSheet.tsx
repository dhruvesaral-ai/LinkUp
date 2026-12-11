import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { BottomSheetModal } from '../BottomSheetModal';
import { SoftButton } from '../SoftButton';
import { VerifiedBadge } from '../VerifiedBadge';
import type { DiscoverCreator } from '../../data/mockCreators';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = {
  visible: boolean;
  creator: DiscoverCreator;
  balance: number;
  mode?: 'voice' | 'video';
  onStartCall: () => void;
  onCancel: () => void;
};

export function VoiceCallConfirmationSheet({
  visible,
  creator,
  balance,
  mode = 'voice',
  onStartCall,
  onCancel,
}: Props) {
  const isVideo = mode === 'video';
  const rate = isVideo
    ? creator.rates.videoCoinsPerMin
    : creator.rates.voiceCoinsPerMin;
  const estimatedMinutes = Math.floor(balance / Math.max(1, rate));
  const actionLabel = isVideo ? 'Start Video Call' : 'Start voice call';

  return (
    <BottomSheetModal visible={visible} onClose={onCancel}>
      <View style={styles.creatorRow}>
        <View style={styles.avatarWrap}>
          <Image
            source={{ uri: creator.photos[0] }}
            style={styles.avatar}
            resizeMode="cover"
          />
          {creator.status === 'online' ? (
            <View style={styles.onlineDot} />
          ) : null}
        </View>
        <View style={styles.creatorCopy}>
          <View style={styles.nameRow}>
            <Text numberOfLines={1} style={[typography.titleMd, styles.name]}>
              {creator.fullName}
            </Text>
            {creator.isVerified ? <VerifiedBadge size={18} /> : null}
          </View>
          <Text style={[typography.bodySm, styles.availability]}>
            {isVideo
              ? 'Online · Available for video call'
              : 'Online · Available for voice call'}
          </Text>
        </View>
      </View>

      <View style={styles.breakdownCard}>
        <View style={styles.row}>
          <Text style={[typography.bodyMd, styles.label]}>
            {isVideo ? 'Video calling rate' : 'Calling rate'}
          </Text>
          <Text style={[typography.labelMd, styles.value]}>
            {rate} coins / minute
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={[typography.bodyMd, styles.label]}>
            Available balance
          </Text>
          <Text style={[typography.labelMd, styles.value]}>
            {balance} coins
          </Text>
        </View>
        <View style={styles.dividerRow}>
          <Text style={[typography.labelMd, styles.estimateLabel]}>
            Estimated calling time
          </Text>
          <Text style={[typography.labelLg, styles.estimateValue]}>
            {estimatedMinutes} {estimatedMinutes === 1 ? 'minute' : 'minutes'}
          </Text>
        </View>
      </View>

      <Text style={[typography.bodySm, styles.disclaimer]}>
        One minute is reserved when you dial and charged when you connect.
        Each minute you start is charged in full. Unanswered calls are free.
      </Text>

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          onPress={onStartCall}
          style={({ pressed }) => [
            styles.startBtn,
            pressed && styles.startBtnPressed,
          ]}
        >
          <Feather
            name={isVideo ? 'video' : 'phone'}
            size={20}
            color={colors.onPrimary}
          />
          <Text style={[typography.labelLg, styles.startText]}>
            {actionLabel}
          </Text>
        </Pressable>

        <SoftButton label="Cancel" variant="secondary" onPress={onCancel} />
      </View>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  creatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingTop: space.xs,
  },
  avatarWrap: {
    position: 'relative',
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceSecondary,
  },
  onlineDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.success,
    borderWidth: 2,
    borderColor: colors.surfaceCard,
  },
  creatorCopy: {
    flex: 1,
    gap: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
  },
  name: {
    color: colors.onSurface,
    flexShrink: 1,
  },
  availability: {
    color: colors.onSurfaceVariant,
  },
  breakdownCard: {
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.md,
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  label: {
    color: colors.onSurfaceVariant,
  },
  value: {
    color: colors.onSurface,
    fontVariant: ['tabular-nums'],
  },
  dividerRow: {
    paddingTop: space.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  estimateLabel: {
    color: colors.onSurface,
  },
  estimateValue: {
    color: colors.onSurface,
    fontVariant: ['tabular-nums'],
  },
  disclaimer: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  actions: {
    gap: space.sm,
  },
  startBtn: {
    width: '100%',
    minHeight: 52,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    paddingHorizontal: space.lg,
    paddingVertical: 12,
  },
  startBtnPressed: {
    backgroundColor: colors.primaryDark,
  },
  startText: {
    color: colors.onPrimary,
  },
});
