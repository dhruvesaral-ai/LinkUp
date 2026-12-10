import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import type { DiscoveryCreator } from '../services/account.service';
import { colors, radii, space, typography } from '../theme/tokens';

type Props = {
  creator: DiscoveryCreator;
  chatCoins?: number;
  onPress: () => void;
};

export function CreatorCard({ creator, chatCoins, onPress }: Props) {
  const name = creator.displayName?.trim() || 'Creator';
  const title = creator.age === null ? name : `${name}, ${creator.age}`;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`View ${title}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.photoWrap}>
        {creator.avatarUrl ? (
          <Image source={{ uri: creator.avatarUrl }} style={styles.photo} />
        ) : (
          <Feather name="user" size={44} color={colors.onSurfaceVariant} />
        )}
      </View>
      <View style={styles.body}>
        <Text numberOfLines={1} style={[typography.labelLg, styles.name]}>
          {title}
        </Text>
        {creator.languages.length > 0 && (
          <Text numberOfLines={1} style={[typography.bodySm, styles.languages]}>
            {creator.languages.slice(0, 2).join(', ')}
          </Text>
        )}
        {chatCoins !== undefined && (
          <Text style={[typography.labelSm, styles.name]}>
            {chatCoins} coins/msg
          </Text>
        )}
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
  body: { padding: 12, gap: space.xs },
  name: { color: colors.onSurface },
  languages: { color: colors.onSurfaceVariant },
});
