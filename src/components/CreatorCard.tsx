import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import type { DiscoveryCreator } from '../services/account.service';
import { colors, radii, space, typography } from '../theme/tokens';
import { StatusPill } from './StatusPill';
import { VerifiedBadge } from './VerifiedBadge';

type Props = {
  creator: DiscoveryCreator;
  chatCoins?: number;
  onPress: () => void;
  onChat: () => void;
};

export function CreatorCard({ creator, chatCoins, onPress, onChat }: Props) {
  const name = creator.displayName?.trim() || 'Creator';
  const title = creator.age === null ? name : `${name}, ${creator.age}`;
  const cover = creator.avatarUrl ?? creator.photoUrls?.[0];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`View ${title}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.photoWrap}>
        {cover ? (
          <Image source={{ uri: cover }} style={styles.photo} />
        ) : (
          <Feather name="user" size={44} color={colors.onSurfaceVariant} />
        )}
        <StatusPill
          status={creator.isOnline ? 'online' : 'offline'}
          style={styles.status}
        />
      </View>
      <View style={styles.body}>
        <View style={styles.nameRow}>
          <Text numberOfLines={1} style={[typography.labelLg, styles.name]}>
            {title}
          </Text>
          {creator.isVerified && <VerifiedBadge size={16} />}
        </View>
        {creator.languages.length > 0 && (
          <Text numberOfLines={1} style={[typography.bodySm, styles.languages]}>
            {creator.languages.slice(0, 2).join(', ')}
          </Text>
        )}
        <View style={styles.footer}>
          {chatCoins !== undefined && (
            <Text style={[typography.labelSm, styles.name]}>
              {chatCoins} coins/msg
            </Text>
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Chat with ${name}`}
            onPress={event => {
              event.stopPropagation();
              onChat();
            }}
            style={styles.chat}
          >
            <Feather name="message-circle" size={18} color={colors.onPrimary} />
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
  cardPressed: { opacity: 0.94 },
  photoWrap: {
    aspectRatio: 4 / 5,
    width: '100%',
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photo: { width: '100%', height: '100%' },
  status: { position: 'absolute', top: 10, left: 10 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  body: { padding: 12, gap: space.xs },
  name: { color: colors.onSurface, flexShrink: 1 },
  languages: { color: colors.onSurfaceVariant },
  footer: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  chat: {
    marginLeft: 'auto',
    borderRadius: radii.pill,
    padding: space.sm,
    backgroundColor: colors.primary,
  },
});
