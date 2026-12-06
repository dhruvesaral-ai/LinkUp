import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { OnboardingChrome } from '../../components/OnboardingChrome';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { PrimaryButton } from '../../components/PrimaryButton';
import { StickerCard } from '../../components/StickerCard';
import { useOnboarding } from '../../context/OnboardingContext';
import { OnboardingStackParamList } from '../../navigation/onboardingTypes';
import { colors, space, type } from '../../theme/tokens';
import {
  getCurrentCoords,
  openLocationSettings,
  requestLocationWhenInUse,
} from '../../utils/location';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'Location'>;

export function OnboardingLocationScreen({ navigation }: Props) {
  const { draft, patchDraft } = useOnboarding();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!draft.signedInWithGoogle) {
      navigation.replace('Welcome');
    }
  }, [draft.signedInWithGoogle, navigation]);

  const goNext = () => navigation.navigate('Gender');

  const shareLocation = async () => {
    setError(null);
    setLoading(true);
    try {
      const permission = await requestLocationWhenInUse();
      if (permission.status === 'blocked') {
        setError('Location is off in settings. Turn it on to see people nearby.');
        return;
      }
      if (permission.status === 'denied') {
        setError('Location permission is needed for nearby matches.');
        return;
      }

      const coords = await getCurrentCoords();
      patchDraft({
        location: {
          latitude: coords.latitude,
          longitude: coords.longitude,
          updatedAt: new Date().toISOString(),
        },
        locationSkipped: false,
      });
      goNext();
    } catch {
      setError('Could not read your location. Try again or skip for now.');
    } finally {
      setLoading(false);
    }
  };

  const skipForNow = () => {
    patchDraft({ location: undefined, locationSkipped: true });
    goNext();
  };

  const openSettings = () => {
    openLocationSettings().catch(() => Linking.openSettings());
  };

  return (
    <ScreenSafeArea edges={['top', 'bottom', 'left', 'right']} style={styles.screen}>
      <OnboardingChrome step={2} total={4} />

      <View style={styles.copy}>
        <Text style={styles.headline}>Show up on the map</Text>
        <Text style={styles.lead}>
          Vibelo uses your location while you use the app so Discover can surface
          people actually near you.
        </Text>
      </View>

      <StickerCard fill="lime" tilt={2} style={styles.sticker}>
        <Text style={styles.stickerLine}>only while you are in the app</Text>
      </StickerCard>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.actions}>
        <PrimaryButton
          label="Share location"
          loading={loading}
          onPress={shareLocation}
        />
        <PrimaryButton
          label="Not now"
          variant="ghost"
          disabled={loading}
          onPress={skipForNow}
        />
        {error?.includes('settings') ? (
          <PrimaryButton
            label="Open settings"
            variant="ghost"
            onPress={openSettings}
          />
        ) : null}
      </View>
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.paper,
    paddingHorizontal: space.lg,
    paddingVertical: space.lg,
    gap: space.lg,
    justifyContent: 'space-between',
  },
  copy: {
    gap: space.sm,
    paddingTop: space.md,
  },
  headline: {
    fontFamily: type.display,
    fontSize: 36,
    lineHeight: 40,
    color: colors.ink,
    maxWidth: 320,
  },
  lead: {
    fontFamily: type.body,
    fontSize: 17,
    lineHeight: 25,
    color: colors.ink2,
    maxWidth: 320,
  },
  sticker: {
    alignSelf: 'flex-start',
  },
  stickerLine: {
    fontFamily: type.body,
    fontSize: 15,
    fontWeight: '700',
    color: colors.ink,
  },
  error: {
    fontFamily: type.body,
    fontSize: 14,
    lineHeight: 20,
    color: colors.accentDeep,
  },
  actions: {
    gap: space.sm,
  },
});