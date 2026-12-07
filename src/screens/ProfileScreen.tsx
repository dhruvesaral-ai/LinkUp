import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { AvatarBubble } from '../components/AvatarBubble';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenSafeArea } from '../components/ScreenSafeArea';
import { StickerCard } from '../components/StickerCard';
import { useProfileContext } from '../context/ProfileContext';
import type { RootStackParamList } from '../navigation/types';
import { colors, space, type } from '../theme/tokens';
import { formatNameWithAge } from '../utils/formatPerson';
import { formatDisplayDate } from '../utils/profileMedia';

export function ProfileScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { profile, clearProfile, updateCreator } = useProfileContext();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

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

  const toggleCreator = async (next: boolean) => {
    if (next) {
      navigation.navigate('CreatorPayout');
      return;
    }
    setBusy(true);
    setError(undefined);
    try {
      await updateCreator({ isActive: false });
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Could not update creator mode.',
      );
    } finally {
      setBusy(false);
    }
  };

  const hasPayout = Boolean(profile.creatorUpiId || profile.creatorBank);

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
          <Text style={styles.creatorTitle}>Earn money from Vibelo</Text>
          <Text style={styles.creatorLead}>
            Get paid to talk. Activate your creator account to receive payouts
            directly to your UPI ID or bank account.
          </Text>
          {error ? (
            <Text accessibilityRole="alert" style={styles.body}>
              {error}
            </Text>
          ) : null}

          <View style={styles.switchRow}>
            <View style={styles.switchCopy}>
              <Text style={styles.switchLabel}>Activate creator account</Text>
              <Text style={styles.switchHint}>
                {profile.creatorActive
                  ? 'Creator mode is active'
                  : 'Off · add bank or UPI details to activate'}
              </Text>
            </View>
            <Switch
              accessibilityLabel="Activate creator account"
              value={!!profile.creatorActive}
              disabled={busy}
              onValueChange={next => {
                void toggleCreator(next);
              }}
              trackColor={{ false: colors.rule, true: colors.accent }}
              thumbColor={colors.paper3}
            />
          </View>

          {hasPayout ? (
            <View style={styles.payoutSummary}>
              {profile.creatorUpiId ? (
                <Text style={styles.payoutLine}>
                  UPI: {profile.creatorUpiId}
                </Text>
              ) : null}
              {profile.creatorBank ? (
                <Text style={styles.payoutLine}>
                  Bank: {profile.creatorBank.accountNumberMasked} ·{' '}
                  {profile.creatorBank.ifsc}
                </Text>
              ) : null}
              <PrimaryButton
                label="Edit payout details"
                variant="ghost"
                disabled={busy}
                onPress={() => navigation.navigate('CreatorPayout')}
              />
            </View>
          ) : null}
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
          onPress={() => {
            void clearProfile().catch(() => {});
          }}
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
  payoutSummary: {
    gap: space.xs,
    marginTop: space.xs,
  },
  payoutLine: {
    fontFamily: type.body,
    fontSize: 13,
    fontWeight: '700',
    color: colors.ink2,
  },
});
