import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import type { DiscoverCreator } from '../data/mockCreators';
import { colors, radii, space, typography } from '../theme/tokens';
import { StatusPill } from './StatusPill';
import { VerifiedBadge } from './VerifiedBadge';

type Props = {
  creator: DiscoverCreator;
  onPressCard: (creator: DiscoverCreator) => void;
  onPressAction: (creator: DiscoverCreator) => void;
};

export function CreatorCard({ creator, onPressCard, onPressAction }: Props) {
  const actionIcon = creator.quickAction === 'call' ? 'phone' : 'message-circle';
  const actionLabel =
    creator.quickAction === 'call'
      ? `Call ${creator.firstName}`
      : `Chat with ${creator.firstName}`;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${creator.firstName}, ${creator.age}`}
      onPress={() => onPressCard(creator)}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}>
      <View style={styles.photoWrap}>
        <Image
          source={{ uri: creator.photos[0] }}
          style={styles.photo}
          resizeMode="cover"
        />
        <StatusPill status={creator.status} style={styles.statusBadge} />
      </View>

      <View style={styles.body}>
        <View style={styles.meta}>
          <View style={styles.nameRow}>
            <Text numberOfLines={1} style={[typography.labelLg, styles.name]}>
              {creator.firstName}, {creator.age}
            </Text>
            {creator.isVerified ? <VerifiedBadge size={16} /> : null}
          </View>
          <Text numberOfLines={1} style={[typography.bodySm, styles.languages]}>
            {creator.languages.slice(0, 2).join(', ')}
          </Text>
        </View>

        <View style={styles.footer}>
          <Text style={[typography.labelSm, styles.rate]}>
            {creator.rates.chatCoins} coins/msg
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={actionLabel}
            hitSlop={6}
            onPress={event => {
              event.stopPropagation();
              onPressAction(creator);
            }}
            style={({ pressed }) => [
              styles.actionBtn,
              pressed && styles.actionBtnPressed,
            ]}>
            <Feather name={actionIcon} size={18} color={colors.onPrimary} />
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  cardPressed: {
    opacity: 0.94,
  },
  photoWrap: {
    aspectRatio: 4 / 5,
    width: '100%',
    backgroundColor: colors.surfaceSecondary,
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  statusBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
  },
  body: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
    gap: space.sm,
  },
  meta: {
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
  languages: {
    color: colors.onSurfaceVariant,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.xs,
    paddingTop: space.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  rate: {
    color: colors.onSurface,
    fontVariant: ['tabular-nums'],
  },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBtnPressed: {
    backgroundColor: colors.primaryDark,
  },
});
