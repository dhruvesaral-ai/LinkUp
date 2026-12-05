import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '../components/PrimaryButton';
import { StickerCard } from '../components/StickerCard';
import { useProfileContext } from '../context/ProfileContext';
import { colors, space, type } from '../theme/tokens';

export function ProfileScreen() {
  const { profile, clearProfile } = useProfileContext();

  if (!profile) {
    return (
      <View style={styles.screen}>
        <Text style={styles.title}>Profile</Text>
        <StickerCard>
          <Text style={styles.body}>Loading your sticker…</Text>
        </StickerCard>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Profile</Text>
      <StickerCard fill="accent" tilt={-2}>
        <Text style={styles.stickerName}>{profile.displayName}</Text>
        <Text style={styles.stickerVibe}>{profile.vibe}</Text>
      </StickerCard>
      <StickerCard>
        <Text style={styles.section}>On radar since</Text>
        <Text style={styles.value}>
          {new Date(profile.createdAt).toLocaleDateString()}
        </Text>
      </StickerCard>
      <PrimaryButton
        label="Reset profile"
        variant="ghost"
        onPress={() => clearProfile()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.paper,
    padding: space.lg,
    gap: space.md,
  },
  title: {
    fontFamily: type.display,
    fontSize: 28,
    color: colors.ink,
  },
  stickerName: {
    fontFamily: type.display,
    fontSize: 24,
    color: colors.accentInk,
  },
  stickerVibe: {
    fontFamily: type.body,
    fontSize: 16,
    color: colors.accentInk,
    marginTop: space.xs,
  },
  section: {
    fontFamily: type.body,
    fontSize: 14,
    fontWeight: '700',
    color: colors.muted,
  },
  value: {
    fontFamily: type.body,
    fontSize: 17,
    color: colors.ink,
    marginTop: space.xs,
  },
  body: {
    fontFamily: type.body,
    fontSize: 16,
    color: colors.ink2,
  },
});