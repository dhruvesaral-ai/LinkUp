import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useRef, useState } from 'react';
import {
  GoogleSignin,
  isSuccessResponse,
} from '@react-native-google-signin/google-signin';
import { authService } from '../../services/auth.service';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { GoogleSignInButton } from '../../components/GoogleSignInButton';
import { OnboardingChrome } from '../../components/OnboardingChrome';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { StickerCard } from '../../components/StickerCard';
import { VibeloLogo } from '../../components/VibeloLogo';
import { useOnboarding } from '../../context/OnboardingContext';
import { useProfileContext } from '../../context/ProfileContext';
import { OnboardingStackParamList } from '../../navigation/onboardingTypes';
import { colors, space, type } from '../../theme/tokens';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'Welcome'>;

export function OnboardingWelcomeScreen({ navigation }: Props) {
  const { setSignedIn } = useOnboarding();
  const { account, acceptAccount, error: restoreError } = useProfileContext();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();
  const signingIn = useRef(false);

  const continueWithGoogle = async () => {
    if (signingIn.current) return;
    signingIn.current = true;
    setLoading(true);
    setError(undefined);
    try {
      if (!account) {
        const { webClientId, iosClientId } = await authService.googleConfig();
        if (!webClientId)
          throw new Error('Google sign-in is not configured on the backend.');
        if (Platform.OS === 'ios' && !iosClientId)
          throw new Error('Google sign-in for iOS is not configured.');
        GoogleSignin.configure({
          webClientId,
          iosClientId: iosClientId ?? undefined,
        });
        await GoogleSignin.hasPlayServices();
        const result = await GoogleSignin.signIn();
        if (!isSuccessResponse(result)) return;
        if (!result.data.idToken)
          throw new Error('Google did not return an ID token.');
        const user = await authService.exchangeGoogleToken(result.data.idToken);
        await acceptAccount(user);
        if (user.onboardingCompletedAt) return;
      }
      setSignedIn();
      navigation.navigate('Location');
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Could not sign in with Google.',
      );
    } finally {
      signingIn.current = false;
      setLoading(false);
    }
  };

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}
    >
      <OnboardingChrome step={1} total={4} />

      <VibeloLogo width={220} style={styles.logo} />

      <View style={styles.hero}>
        <Text style={styles.headline}>People near you, one wave away</Text>
        <Text style={styles.lead}>
          Vibelo helps you chat or call when you are in the same place — no
          endless scrolling.
        </Text>
      </View>

      <StickerCard fill="lime" tilt={-3} style={styles.sticker}>
        <Text style={styles.stickerLine}>wave, match, talk</Text>
      </StickerCard>

      <View style={styles.actions}>
        <GoogleSignInButton loading={loading} onPress={continueWithGoogle} />
        {error || restoreError ? (
          <Text accessibilityRole="alert" style={styles.fine}>
            {error ?? restoreError}
          </Text>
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
    gap: space.xl,
    justifyContent: 'space-between',
  },
  logo: {
    alignSelf: 'center',
    marginTop: space.sm,
  },
  hero: {
    gap: space.md,
    paddingTop: space.md,
  },
  headline: {
    fontFamily: type.display,
    fontSize: 40,
    lineHeight: 44,
    color: colors.ink,
    maxWidth: 340,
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
    transform: [{ rotate: '-2deg' }],
  },
  stickerLine: {
    fontFamily: type.display,
    fontSize: 20,
    color: colors.ink,
  },
  actions: {
    gap: space.sm,
  },
  fine: {
    fontFamily: type.body,
    fontSize: 13,
    lineHeight: 18,
    color: colors.muted,
    textAlign: 'center',
    paddingHorizontal: space.sm,
  },
});
