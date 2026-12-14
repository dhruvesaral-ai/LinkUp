import {
  GoogleSignin,
  isSuccessResponse,
} from '@react-native-google-signin/google-signin';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useRef, useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { GoogleSignInButton } from '../../components/GoogleSignInButton';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { SystemStateView } from '../../components/system/SystemStateView';
import { VibeloLogo } from '../../components/VibeloLogo';
import { useOnboarding } from '../../context/OnboardingContext';
import { useProfileContext } from '../../context/ProfileContext';
import { onboardingSteps, type OnboardingStackParamList } from '../../navigation/onboardingTypes';
import { authService } from '../../services/auth.service';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'Welcome'>;

const COLLAGE = {
  topLeft: require('../../../assets/splash-screen-images/Warm Parkside Portrait.png'),
  bottomLeft: require('../../../assets/splash-screen-images/Cozy Café Portrait with Latte.png'),
  topRight: require('../../../assets/splash-screen-images/Relaxed Portrait on a Park Bench.png'),
  bottomRight: require('../../../assets/splash-screen-images/Warm Smile Over a Cozy Mug.png'),
};

export function OnboardingWelcomeScreen({ navigation }: Props) {
  const { restoreDraft, resetDraft } = useOnboarding();
  const { account, acceptAccount, error: restoreError } = useProfileContext();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [signInFailedOpen, setSignInFailedOpen] = useState(false);
  const signingIn = useRef(false);

  const continuePreview = () => {
    setError(undefined);
    resetDraft();
    navigation.navigate('Location');
  };

  const continueWithGoogle = async () => {
    if (signingIn.current) return;
    signingIn.current = true;
    setLoading(true);
    setError(undefined);
    try {
      let user = account;
      if (!user) {
        const { webClientId, iosClientId } = await authService.googleConfig();
        if (!webClientId) {
          throw new Error('Google sign-in is not configured on the backend.');
        }
        if (Platform.OS === 'ios' && !iosClientId) {
          throw new Error('Google sign-in for iOS is not configured.');
        }
        GoogleSignin.configure({
          webClientId,
          iosClientId: iosClientId ?? undefined,
        });
        await GoogleSignin.hasPlayServices();
        const result = await GoogleSignin.signIn();
        if (!isSuccessResponse(result)) return;
        if (!result.data.idToken) {
          throw new Error('Google did not return an ID token.');
        }
        user = await authService.exchangeGoogleToken(result.data.idToken);
        await acceptAccount(user);
        if (user.onboardingCompletedAt) return;
      }
      restoreDraft(user);
      const lastStep = Math.max(0, onboardingSteps.indexOf(user.onboardingStep));
      navigation.reset({
        index: lastStep + 1,
        routes: [{ name: 'Welcome' }, ...onboardingSteps.slice(0, lastStep + 1).map(name => ({ name }))],
      });
    } catch (cause) {
      const message =
        cause instanceof Error
          ? cause.message
          : 'Could not sign in with Google.';
      setError(message);
      setSignInFailedOpen(true);
    } finally {
      signingIn.current = false;
      setLoading(false);
    }
  };

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}>
        <View style={styles.brandHeader}>
          <VibeloLogo variant="compact" />
        </View>

        <View style={styles.collage}>
          <View style={styles.collageCol}>
            <View style={[styles.photoTile, styles.ratioTall]}>
              <Image
                source={COLLAGE.topLeft}
                style={styles.photo}
                resizeMode="cover"
              />
            </View>
            <View style={[styles.photoTile, styles.ratioWide]}>
              <Image
                source={COLLAGE.bottomLeft}
                style={styles.topAlignedPhoto}
                resizeMode="cover"
              />
            </View>
          </View>

          <View style={[styles.collageCol, styles.collageColOffset]}>
            <View style={[styles.photoTile, styles.ratioWide]}>
              <Image
                source={COLLAGE.topRight}
                style={styles.topAlignedPhoto}
                resizeMode="cover"
              />
            </View>
            <View style={[styles.photoTile, styles.ratioTall]}>
              <Image
                source={COLLAGE.bottomRight}
                style={styles.photo}
                resizeMode="cover"
              />
            </View>
          </View>
        </View>

        <View style={styles.footer}>
          <View style={styles.copy}>
            <Text style={[typography.displayLg, styles.headline]}>
              Good conversations start here.
            </Text>
            <Text style={[typography.bodyMd, styles.supporting]}>
              Meet new people, share your thoughts and find someone who gets
              your vibe.
            </Text>
          </View>

          <GoogleSignInButton loading={loading} onPress={continueWithGoogle} resume={Boolean(account)} />
          {!account && (
            <Pressable
              accessibilityRole="link"
              onPress={() => navigation.navigate('CreatorLogin')}
              style={styles.creatorLogin}>
              <Text style={[typography.bodyMd, styles.legal]}>
                Are you a creator? <Text style={styles.legalLink}>Login here</Text>
              </Text>
            </Pressable>
          )}

          {error || restoreError ? (
            <Text accessibilityRole="alert" style={[typography.bodySm, styles.errorText]}>
              {error ?? restoreError}
            </Text>
          ) : null}

          <Text style={[typography.bodySm, styles.legal]}>
            By continuing, you agree to Vibelo&apos;s{' '}
            <Text
              style={styles.legalLink}
              onPress={() =>
                Alert.alert(
                  'Terms of Service',
                  'Terms of Service will be linked here.',
                )
              }>
              Terms of Service
            </Text>{' '}
            and{' '}
            <Text
              style={styles.legalLink}
              onPress={() =>
                Alert.alert(
                  'Privacy Policy',
                  'Privacy Policy will be linked here.',
                )
              }>
              Privacy Policy
            </Text>
            .
          </Text>
        </View>
      </ScrollView>

      <Modal
        visible={signInFailedOpen}
        animationType="slide"
        onRequestClose={() => setSignInFailedOpen(false)}>
        <SystemStateView
          kind="sign_in_failed"
          onBack={() => setSignInFailedOpen(false)}
          onPrimary={() => {
            setSignInFailedOpen(false);
            continueWithGoogle().catch(() => {});
          }}
          onSecondary={() => setSignInFailedOpen(false)}
          onTertiary={() => {
            setSignInFailedOpen(false);
            continuePreview();
          }}
        />
      </Modal>
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  creatorLogin: { paddingVertical: space.sm, alignItems: 'center' },
  screen: {
    backgroundColor: colors.surface,
  },
  container: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: space.pageMargin,
    paddingTop: space.md,
    paddingBottom: space.lg,
    gap: space.lg,
  },
  brandHeader: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  collage: {
    flexDirection: 'row',
    gap: space.sm,
  },
  collageCol: {
    flex: 1,
    gap: space.sm,
  },
  collageColOffset: {
    paddingTop: space.md,
  },
  photoTile: {
    borderRadius: radii.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceSecondary,
  },
  ratioTall: {
    aspectRatio: 4 / 5,
  },
  ratioWide: {
    aspectRatio: 4 / 3,
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  topAlignedPhoto: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    // A portrait fills a 4:3 tile's width at roughly 146% of its height.
    height: '146%',
  },
  footer: {
    gap: space.md,
  },
  copy: {
    gap: space.sm,
    alignItems: 'center',
  },
  headline: {
    color: colors.onSurface,
    textAlign: 'center',
  },
  supporting: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  errorText: {
    color: colors.error,
    textAlign: 'center',
  },
  legal: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    paddingHorizontal: space.sm,
  },
  legalLink: {
    color: colors.onSurface,
    textDecorationLine: 'underline',
    fontWeight: '500',
  },
});
