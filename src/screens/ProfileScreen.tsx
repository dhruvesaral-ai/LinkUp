import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { AvatarBubble } from '../components/AvatarBubble';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenSafeArea } from '../components/ScreenSafeArea';
import { StickerCard } from '../components/StickerCard';
import { useProfileContext } from '../context/ProfileContext';
import { colors, radii, space, type } from '../theme/tokens';
import { formatNameWithAge } from '../utils/formatPerson';
import { formatDisplayDate } from '../utils/profileMedia';

export function ProfileScreen() {
  const { profile, clearProfile, updateProfile } = useProfileContext();
  const [tagline, setTagline] = useState(profile?.creatorTagline ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    setTagline(profile?.creatorTagline ?? '');
  }, [profile?.creatorTagline]);

  if (!profile) {
    return (
      <ScreenSafeArea style={styles.screen}>
        <Text style={styles.title}>Profile</Text>
        <StickerCard>
          <Text style={styles.body}>Loading your sticker…</Text>
        </StickerCard>
      </ScreenSafeArea>
    );
  }

  const saveCreator = async (next: boolean) => {
    setBusy(true);
    setError(undefined);
    try {
      await updateProfile({creatorActive: next, creatorTagline: tagline.trim()});
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not update creator mode.');
    } finally { setBusy(false); }
  };

  return (
    <ScreenSafeArea style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Profile</Text>
        <View style={styles.identity}>
          <AvatarBubble
            name={profile.displayName}
            size={72}
            imageUri={profile.avatarUri}
          />
          <StickerCard fill="accent" tilt={-2} style={styles.identityCard}>
            <Text style={styles.stickerName}>
              {formatNameWithAge(profile.displayName, profile.dateOfBirth)}
            </Text>
            {profile.vibe ? (
              <Text style={styles.stickerVibe}>{profile.vibe}</Text>
            ) : null}
          </StickerCard>
        </View>

        <StickerCard>
          <Text style={styles.section}>birthday</Text>
          <Text style={styles.value}>
            {formatDisplayDate(profile.dateOfBirth) || profile.dateOfBirth}
          </Text>
        </StickerCard>

        <StickerCard fill="lime" tilt={1} style={styles.creatorCard}>
          <Text style={styles.creatorTitle}>Creator profile</Text>
          <Text style={styles.creatorLead}>
            Turn on creator mode to appear as a creator on Discover.
          </Text>
          {error ? <Text accessibilityRole="alert" style={styles.body}>{error}</Text> : null}

          <Text style={styles.fieldLabel}>creator tagline</Text>
          <TextInput
            style={styles.input}
            value={tagline}
            onChangeText={setTagline}
            placeholder="what you offer in paid chat"
            placeholderTextColor={colors.muted}
            maxLength={80}
          />

          <PrimaryButton label="Save tagline" disabled={busy}
            onPress={() => { void saveCreator(Boolean(profile.creatorActive)); }} />

          <View style={styles.switchRow}>
            <View style={styles.switchCopy}>
              <Text style={styles.switchLabel}>List me on home</Text>
              <Text style={styles.switchHint}>
                {profile.creatorActive ? 'Your creator card is visible on Discover' : 'Creator mode is off'}
              </Text>
            </View>
            <Switch
              accessibilityLabel="Creator mode"
              value={!!profile.creatorActive}
              disabled={busy}
              onValueChange={next => { void saveCreator(next); }}
              trackColor={{ false: colors.rule, true: colors.accent }}
              thumbColor={colors.paper3}
            />
          </View>

        </StickerCard>

        <StickerCard>
          <Text style={styles.section}>on radar since</Text>
          <Text style={styles.value}>
            {new Date(profile.createdAt).toLocaleDateString()}
          </Text>
        </StickerCard>

        <PrimaryButton
          label="Sign out"
          variant="ghost"
          onPress={() => { void clearProfile().catch(() => {}); }}
        />
      </ScrollView>
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.paper,
  },
  scroll: {
    padding: space.lg,
    gap: space.md,
    paddingBottom: space.xl,
  },
  title: {
    fontFamily: type.display,
    fontSize: 28,
    color: colors.ink,
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  identityCard: {
    flex: 1,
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
  creatorCard: {
    gap: space.sm,
  },
  creatorTitle: {
    fontFamily: type.display,
    fontSize: 22,
    color: colors.ink,
  },
  creatorLead: {
    fontFamily: type.body,
    fontSize: 15,
    lineHeight: 22,
    color: colors.ink2,
  },
  commission: {
    fontFamily: type.body,
    fontSize: 13,
    fontWeight: '700',
    color: colors.muted,
    marginBottom: space.xs,
  },
  fieldLabel: {
    fontFamily: type.body,
    fontSize: 14,
    fontWeight: '700',
    color: colors.muted,
    marginTop: space.xs,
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
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    marginTop: space.sm,
  },
  switchCopy: {
    flex: 1,
  },
  switchLabel: {
    fontFamily: type.body,
    fontSize: 16,
    fontWeight: '700',
    color: colors.ink,
  },
  switchHint: {
    fontFamily: type.body,
    fontSize: 13,
    color: colors.muted,
    marginTop: 2,
  },
  masked: {
    fontFamily: type.body,
    fontSize: 12,
    color: colors.muted,
    marginTop: space.xs,
  },
  earnings: {
    fontFamily: type.body,
    fontSize: 14,
    fontWeight: '700',
    color: colors.ink2,
    marginTop: space.xs,
  },
});
