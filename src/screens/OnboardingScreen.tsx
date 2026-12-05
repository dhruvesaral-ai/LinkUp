import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { PrimaryButton } from '../components/PrimaryButton';
import { StickerCard } from '../components/StickerCard';
import { colors, radii, space, type } from '../theme/tokens';
import { UserProfile } from '../types';

type Props = {
  onComplete: (profile: UserProfile) => void;
};

export function OnboardingScreen({ onComplete }: Props) {
  const [displayName, setDisplayName] = useState('');
  const [vibe, setVibe] = useState('');

  const canContinue = displayName.trim().length >= 2 && vibe.trim().length >= 3;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.wordmark}>LINK UP</Text>
        <Text style={styles.lead}>
          Put yourself on the radar so nearby people can chat or call you.
        </Text>
      </View>

      <StickerCard fill="lime" tilt={-2} style={styles.card}>
        <Text style={styles.cardTitle}>Your sticker</Text>
        <Text style={styles.fieldLabel}>display name</Text>
        <TextInput
          accessibilityLabel="Display name"
          placeholder="what friends call you"
          placeholderTextColor={colors.muted}
          style={styles.input}
          value={displayName}
          onChangeText={setDisplayName}
          maxLength={24}
        />
        <Text style={styles.fieldLabel}>vibe tag</Text>
        <TextInput
          accessibilityLabel="Vibe tag"
          placeholder="late-night voice notes"
          placeholderTextColor={colors.muted}
          style={styles.input}
          value={vibe}
          onChangeText={setVibe}
          maxLength={40}
        />
      </StickerCard>

      <PrimaryButton
        label="Go live on radar"
        disabled={!canContinue}
        onPress={() =>
          onComplete({
            displayName: displayName.trim(),
            vibe: vibe.trim(),
            createdAt: new Date().toISOString(),
          })
        }
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.paper,
    padding: space.lg,
    gap: space.lg,
    justifyContent: 'center',
  },
  header: {
    gap: space.sm,
  },
  wordmark: {
    fontFamily: type.display,
    fontSize: 36,
    color: colors.ink,
    letterSpacing: 0.5,
  },
  lead: {
    fontFamily: type.body,
    fontSize: 17,
    lineHeight: 24,
    color: colors.ink2,
    maxWidth: 340,
  },
  card: {
    gap: space.sm,
  },
  cardTitle: {
    fontFamily: type.display,
    fontSize: 22,
    color: colors.ink,
    marginBottom: space.xs,
  },
  fieldLabel: {
    fontFamily: type.body,
    fontSize: 14,
    fontWeight: '700',
    color: colors.muted,
  },
  input: {
    fontFamily: type.body,
    fontSize: 16,
    color: colors.ink,
    backgroundColor: colors.paper3,
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: radii.card,
    paddingHorizontal: space.md,
    paddingVertical: space.sm + 2,
    marginBottom: space.sm,
  },
});