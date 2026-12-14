import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { IconCircleButton } from '../../components/IconCircleButton';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { SoftButton } from '../../components/SoftButton';
import { useOnboarding } from '../../context/OnboardingContext';
import { useProfileContext } from '../../context/ProfileContext';
import {
  onboardingSteps,
  type OnboardingStackParamList,
} from '../../navigation/onboardingTypes';
import { authService } from '../../services/auth.service';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'CreatorLogin'>;

export function CreatorLoginScreen({ navigation }: Props) {
  const { acceptAccount } = useProfileContext();
  const { restoreDraft } = useOnboarding();
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [challenge, setChallenge] = useState<string>();
  const [seconds, setSeconds] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const working = useRef(false);
  const resendAt = useRef(0);

  useEffect(() => {
    if (!challenge) return;
    const clock = setInterval(
      () =>
        setSeconds(
          Math.max(0, Math.ceil((resendAt.current - Date.now()) / 1000)),
        ),
      1000,
    );
    return () => clearInterval(clock);
  }, [challenge]);

  async function submit(sendCode: boolean) {
    if (working.current) return;
    working.current = true;
    setBusy(true);
    setError('');
    try {
      if (sendCode || !challenge) {
        const result = await authService.requestCreatorOtp(phone);
        resendAt.current = Date.now() + result.retryAfterSeconds * 1000;
        setSeconds(result.retryAfterSeconds);
        setChallenge(result.challengeId);
        setCode('');
        return;
      }
      const user = await authService.verifyCreatorOtp(phone, challenge, code);
      restoreDraft(user);
      await acceptAccount(user);
      if (user.onboardingCompletedAt) return;
      const step = Math.max(0, onboardingSteps.indexOf(user.onboardingStep));
      navigation.reset({
        index: step + 1,
        routes: [
          { name: 'Welcome' },
          ...onboardingSteps.slice(0, step + 1).map(name => ({ name })),
        ],
      });
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Creator sign-in failed. Try again.',
      );
    } finally {
      working.current = false;
      setBusy(false);
    }
  }

  return (
    <ScreenSafeArea
      style={styles.screen}
      edges={['top', 'bottom', 'left', 'right']}
    >
      <IconCircleButton
        icon="arrow-left"
        accessibilityLabel="Back"
        onPress={() => navigation.goBack()}
      />
      <View style={styles.form}>
        <Text style={[typography.headlineLg, styles.text]}>Creator login</Text>
        <Text style={[typography.bodyMd, styles.text]}>
          {challenge
            ? `Enter the four-digit code sent to +91 ${phone}.`
            : 'Enter the mobile number registered on your creator profile.'}
        </Text>
        <View style={styles.field}>
          {!challenge && (
            <Text style={[typography.labelLg, styles.text]}>+91</Text>
          )}
          <TextInput
            accessibilityLabel={challenge ? 'One-time code' : 'Mobile number'}
            keyboardType="number-pad"
            autoComplete={challenge ? 'sms-otp' : 'tel-national'}
            maxLength={challenge ? 4 : 10}
            editable={!busy}
            value={challenge ? code : phone}
            onChangeText={value =>
              (challenge ? setCode : setPhone)(value.replace(/\D/g, ''))
            }
            style={[typography.bodyLg, styles.input]}
          />
        </View>
        {!!error && (
          <Text
            accessibilityRole="alert"
            style={[typography.bodySm, styles.error]}
          >
            {error}
          </Text>
        )}
        <SoftButton
          label={
            busy
              ? 'Please wait…'
              : challenge
              ? 'Verify and sign in'
              : 'Send code'
          }
          variant="primary"
          disabled={
            busy ||
            (challenge ? code.length !== 4 : !/^[6-9]\d{9}$/.test(phone))
          }
          onPress={() => void submit(false)}
        />
        {challenge && (
          <>
            <SoftButton
              label={seconds ? `Resend in ${seconds}s` : 'Resend code'}
              disabled={busy || seconds > 0}
              onPress={() => void submit(true)}
            />
            <SoftButton
              label="Change number"
              disabled={busy}
              onPress={() => {
                setChallenge(undefined);
                setError('');
              }}
            />
          </>
        )}
      </View>
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surface,
    paddingHorizontal: space.pageMargin,
    paddingTop: space.md,
  },
  form: { gap: space.md, marginTop: space.xl },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radii.lg,
    paddingHorizontal: space.md,
  },
  input: { flex: 1, color: colors.onSurface, minHeight: 48 },
  text: { color: colors.onSurface },
  error: { color: colors.error },
});
