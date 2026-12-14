import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { IconCircleButton } from '../../components/IconCircleButton';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { useOnboarding } from '../../context/OnboardingContext';
import { useProfileContext } from '../../context/ProfileContext';
import type { OnboardingStackParamList } from '../../navigation/onboardingTypes';
import { colors, radii, space, typography } from '../../theme/tokens';
import type { UserProfile } from '../../types';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'Complete'>;

const illustrationSource = require('../../../assets/illustrations/profile-complete-illustration.png');

export function OnboardingCompleteScreen({ navigation }: Props) {
  const { draft } = useOnboarding();
  const { account, finishOnboarding, completePreviewOnboarding } =
    useProfileContext();
  const [saving, setSaving] = useState(false);

  const exploreVibelo = async () => {
    if (saving) return;
    if (!draft.displayName.trim() || !draft.gender || !draft.dateOfBirth) {
      Alert.alert('Profile details required', 'Go back and finish your profile details.');
      return;
    }
    if (account?.creatorProfile?.isActive) {
      navigation.navigate('CreatorMedia');
      return;
    }
    setSaving(true);
    const nextProfile: UserProfile = {
      displayName: draft.displayName.trim(),
      gender: draft.gender,
      dateOfBirth: draft.dateOfBirth,
      vibe: '',
      avatarUri: draft.avatarUri,
      location: draft.location,
      languages: draft.languages,
      createdAt: new Date().toISOString(),
    };

    try {
      if (draft.signedIn) {
        await finishOnboarding();
      } else {
        completePreviewOnboarding(nextProfile);
      }
    } catch (error) {
      Alert.alert('Could not save your profile', error instanceof Error ? error.message : 'Try again shortly.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}>
      <View style={styles.header}>
        <IconCircleButton
          icon="arrow-left"
          accessibilityLabel="Back"
          onPress={() => navigation.goBack()}
        />
      </View>

      <View style={styles.center}>
        <View style={styles.illustrationWrap}>
          <Image
            source={illustrationSource}
            style={styles.illustration}
            resizeMode="contain"
          />
        </View>

        <View style={styles.copy}>
          <Text style={[typography.displayLg, styles.headline]}>
            You&apos;re all set!
          </Text>
          <Text style={[typography.bodyLg, styles.supporting]}>
            Your next great conversation is just a tap away.
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Explore Vibelo"
          disabled={saving}
          onPress={() => {
            void exploreVibelo();
          }}
          style={({ pressed }) => [
            styles.exploreBtn,
            pressed && !saving && styles.exploreBtnPressed,
            saving && styles.exploreBtnDisabled,
          ]}>
          {saving ? (
            <ActivityIndicator color={colors.onPrimary} />
          ) : (
            <Text style={[typography.labelLg, styles.exploreBtnText]}>
              {account?.creatorProfile?.isActive ? 'Add creator media' : 'Explore Vibelo'}
            </Text>
          )}
        </Pressable>
      </View>
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surface,
    justifyContent: 'space-between',
    paddingHorizontal: space.pageMargin,
    paddingTop: space.md,
    paddingBottom: space.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  center: {
    alignItems: 'center',
    gap: space.lg,
    paddingVertical: space.lg,
  },
  illustrationWrap: {
    width: 192,
    height: 192,
    borderRadius: radii.xl,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  illustration: {
    width: '100%',
    height: '100%',
  },
  copy: {
    alignItems: 'center',
    gap: space.sm,
    maxWidth: 320,
  },
  headline: {
    color: colors.onSurface,
    textAlign: 'center',
  },
  supporting: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  footer: {
    gap: space.sm,
  },
  exploreBtn: {
    width: '100%',
    minHeight: 52,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
    paddingVertical: 12,
  },
  exploreBtnPressed: {
    backgroundColor: colors.primaryDark,
  },
  exploreBtnDisabled: {
    opacity: 0.65,
  },
  exploreBtnText: {
    color: colors.onPrimary,
  },
});
