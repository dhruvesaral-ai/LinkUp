import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { IconCircleButton } from '../../components/IconCircleButton';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { SoftButton } from '../../components/SoftButton';
import { useOnboardingStep } from '../../hooks/useOnboardingStep';
import type { OnboardingStackParamList } from '../../navigation/onboardingTypes';
import { colors, radii, space, typography } from '../../theme/tokens';
import {
  getCurrentCoords,
  locationErrorMessage,
  openLocationSettings,
  requestLocationWhenInUse,
} from '../../utils/location';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'Location'>;

const illustrationSource = require('../../../assets/illustrations/location-illustration.png');

export function OnboardingLocationScreen({ navigation }: Props) {
  const { advance, saving } = useOnboardingStep(navigation);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [blocked, setBlocked] = useState(false);

  const allowLocation = async () => {
    setError(null);
    setBlocked(false);
    setLoading(true);
    try {
      const permission = await requestLocationWhenInUse();
      if (permission.status === 'blocked') {
        setBlocked(true);
        setError(
          'Location is disabled in settings. Enable it or tap Not Now to continue.',
        );
        return;
      }
      if (permission.status === 'denied') {
        setError(
          'Location access was denied. You can try again or tap Not Now.',
        );
        return;
      }

      const coords = await getCurrentCoords();
      await advance('Gender', {
        location: {
          latitude: coords.latitude,
          longitude: coords.longitude,
          updatedAt: new Date().toISOString(),
        },
        locationSkipped: false,
      });
    } catch (cause) {
      setError(`${locationErrorMessage(cause)} You can also tap Not Now to continue.`);
    } finally {
      setLoading(false);
    }
  };

  const skipForNow = () => {
    void advance('Gender', { location: undefined, locationSkipped: true });
  };

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}>
      <View style={styles.header}>
        <IconCircleButton
          icon="arrow-left"
          accessibilityLabel="Back to Welcome"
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
          <Text style={[typography.headlineLg, styles.headline]}>
            Connections feel closer.
          </Text>
          <Text style={[typography.bodyMd, styles.supporting]}>
            Allow location access so we can personalize recommendations and help
            you discover creators who share your city and language.
          </Text>
        </View>

        <View style={styles.privacyPill}>
          <Feather name="lock" size={16} color={colors.onSurfaceSecondary} />
          <Text style={[typography.bodySm, styles.privacyText]}>
            Your exact location is never shown publicly.
          </Text>
        </View>

        {error ? (
          <View style={styles.feedback}>
            <Text
              accessibilityRole="alert"
              style={[typography.bodySm, styles.errorText]}>
              {error}
            </Text>
            {blocked ? (
              <Pressable
                onPress={() => {
                  openLocationSettings().catch(() => Linking.openSettings());
                }}>
                <Text style={[typography.labelMd, styles.settingsLink]}>
                  Open Settings
                </Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}
      </View>

      <View style={styles.footer}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Allow Location"
          disabled={loading || saving}
          onPress={() => {
            void allowLocation();
          }}
          style={({ pressed }) => [
            styles.allowBtn,
            pressed && !loading && styles.allowBtnPressed,
            loading && styles.allowBtnDisabled,
          ]}>
          {loading ? (
            <ActivityIndicator color={colors.onPrimary} />
          ) : (
            <Text style={[typography.labelLg, styles.allowBtnText]}>
              Allow Location
            </Text>
          )}
        </Pressable>

        <SoftButton
          label="Not Now"
          variant="secondary"
          disabled={loading || saving}
          onPress={skipForNow}
        />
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
  privacyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  privacyText: {
    color: colors.onSurfaceSecondary,
  },
  feedback: {
    alignItems: 'center',
    gap: space.xs,
    maxWidth: 320,
  },
  errorText: {
    color: colors.error,
    textAlign: 'center',
  },
  settingsLink: {
    color: colors.onSurface,
    textDecorationLine: 'underline',
  },
  footer: {
    gap: space.sm,
  },
  allowBtn: {
    width: '100%',
    minHeight: 52,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
    paddingVertical: 12,
  },
  allowBtnPressed: {
    backgroundColor: colors.primaryDark,
  },
  allowBtnDisabled: {
    opacity: 0.65,
  },
  allowBtnText: {
    color: colors.onPrimary,
  },
});
