import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { space, type } from '../theme/tokens';
import { CreatorListing } from '../types';
import { genderHomeCardTheme, genderLabel } from '../utils/gender';
import { formatNameWithAge } from '../utils/formatPerson';
import { AvatarBubble } from './AvatarBubble';
import { PrimaryButton } from './PrimaryButton';
import { StickerCard } from './StickerCard';

type Props = {
  creator: CreatorListing;
  tilt?: number;
  onChat: () => void;
};

export function CreatorHomeCard({ creator, tilt = 0, onChat }: Props) {
  const theme = useMemo(
    () => genderHomeCardTheme(creator.gender),
    [creator.gender],
  );

  return (
    <StickerCard fill={theme.fill} tilt={tilt} style={styles.card}>
      <View style={styles.row}>
        <AvatarBubble
          name={creator.name}
          size={64}
          imageUri={creator.avatarUri || undefined}
        />
        <View style={styles.meta}>
          <Text style={[styles.name, { color: theme.nameColor }]}>
            {formatNameWithAge(creator.name, creator.dateOfBirth)}
          </Text>
          <Text style={[styles.gender, { color: theme.subtleColor }]}>
            {genderLabel(creator.gender)}
          </Text>
          <Text style={[styles.tagline, { color: theme.bodyColor }]}>
            {creator.tagline}
          </Text>
          {creator.vibe ? (
            <Text style={[styles.vibe, { color: theme.subtleColor }]}>
              {creator.vibe}
            </Text>
          ) : null}
        </View>
      </View>
      <PrimaryButton
        label="Chat or call"
        onPress={onChat}
        style={styles.cta}
      />
    </StickerCard>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: space.md,
  },
  row: {
    flexDirection: 'row',
    gap: space.md,
    alignItems: 'center',
  },
  meta: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    fontFamily: type.body,
    fontSize: 18,
    fontWeight: '700',
  },
  gender: {
    fontFamily: type.body,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
    textTransform: 'lowercase',
  },
  tagline: {
    fontFamily: type.body,
    fontSize: 15,
    lineHeight: 21,
    marginTop: 4,
  },
  vibe: {
    fontFamily: type.body,
    fontSize: 13,
    marginTop: 4,
  },
  cta: {
    width: '100%',
  },
});