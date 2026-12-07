import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useRef, useState } from 'react';
import {
  GoogleSignin,
  isSuccessResponse,
} from '@react-native-google-signin/google-signin';
import { authService } from '../../services/auth.service';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { GoogleSignInButton } from '../../components/GoogleSignInButton';
import { OnboardingChrome } from '../../components/OnboardingChrome';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { StickerCard } from '../../components/StickerCard';
import { VibeloLogo } from '../../components/VibeloLogo';
import { useOnboarding } from '../../context/OnboardingContext';
import { useProfileContext } from '../../context/ProfileContext';
import { OnboardingStackParamList } from '../../navigation/onboardingTypes';
import { colors, radii, space, type } from '../../theme/tokens';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'Welcome'>;

export function OnboardingWelcomeScreen({ navigation }: Props) {
  const { setSignedIn } = useOnboarding();
  const { account, acceptAccount, error: restoreError } = useProfileContext();
  const [loading, setLoading] = useState<'google' | 'a' | 'b'>();
  const [error, setError] = useState<string>();
  const [testLoginEnabled, setTestLoginEnabled] = useState(false);
  const [testKey, setTestKey] = useState('');
  const signingIn = useRef(false);

  useEffect(() => {
    if (account) return;
    let active = true;
    void authService.googleConfig().then(
      config => {
        if (active) setTestLoginEnabled(config.testLoginEnabled === true);
      },
      () => {},
    );
    return () => {
      active = false;
    };
  }, [account]);

  const continueWithGoogle = async () => {
    if (signingIn.current) return;
    signingIn.current = true;
    setLoading('google');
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
      setLoading(undefined);
    }
  };

  const continueWithTestAccount = async (slot: 'a' | 'b') => {
    const key = testKey.trim();
    if (signingIn.current || !key) return;
    signingIn.current = true;
    setLoading(slot);
    setError(undefined);
    try {
      const user = await authService.signInWithTestAccount(slot, key);
      await acceptAccount(user);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Could not sign in to the test account.',
      );
    } finally {
      signingIn.current = false;
      setLoading(undefined);
    }
  };

  return (
    <ScreenSafeArea edges={['top', 'bottom', 'left', 'right']}>
      <KeyboardAvoidingView style={styles.container} behavior="padding">
        <ScrollView
          contentContainerStyle={styles.screen}
          keyboardShouldPersistTaps="handled"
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
            <GoogleSignInButton
              loading={loading === 'google'}
              disabled={loading !== undefined}
              onPress={continueWithGoogle}
            />
            {testLoginEnabled && !account ? (
              <View style={styles.testAccess}>
                <TextInput
                  accessibilityLabel="Test access key"
                  placeholder="Test access key"
                  placeholderTextColor={colors.muted}
                  autoCapitalize="none"
                  autoCorrect={false}
                  secureTextEntry
                  value={testKey}
                  onChangeText={setTestKey}
                  editable={loading === undefined}
                  style={styles.keyInput}
                />
                {(['a', 'b'] as const).map(slot => (
                  <PrimaryButton
                    key={slot}
                    label={`Use test account ${slot.toUpperCase()}`}
                    variant="ghost"
                    loading={loading === slot}
                    disabled={loading !== undefined || !testKey.trim()}
                    onPress={() => {
                      void continueWithTestAccount(slot);
                    }}
                  />
                ))}
              </View>
            ) : null}
            {error || restoreError ? (
              <Text accessibilityRole="alert" style={styles.fine}>
                {error ?? restoreError}
              </Text>
            ) : null}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  screen: {
    flexGrow: 1,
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
  testAccess: {
    gap: space.sm,
    marginTop: space.sm,
  },
  keyInput: {
    minHeight: 48,
    paddingHorizontal: space.md,
    borderRadius: radii.pill,
    borderWidth: 2,
    borderColor: colors.rule,
    backgroundColor: colors.paper3,
    color: colors.ink,
    fontFamily: type.body,
    fontSize: 16,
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
