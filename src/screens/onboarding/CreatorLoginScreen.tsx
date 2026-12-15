import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useRef, useState } from 'react';
import {
  NativeModules,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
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
function getSmsConsent() {
  if (Platform.OS !== 'android') return undefined;
  return NativeModules?.CreatorOtpConsent as
    | { listen(): Promise<string | null>; stop(): void }
    | undefined;
}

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
  const smsAttempt = useRef(0);

  useEffect(
    () => () => {
      smsAttempt.current += 1;
      getSmsConsent()?.stop();
    },
    [],
  );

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
        const attempt = ++smsAttempt.current;
        setCode('');
        void getSmsConsent()
          ?.listen()
          .then(received => {
            if (
              attempt === smsAttempt.current &&
              received &&
              /^\d{4}$/.test(received)
            ) {
              setCode(received);
            }
          })
          .catch(() => {});
        const result = await authService.requestCreatorOtp(phone);
        resendAt.current = Date.now() + result.retryAfterSeconds * 1000;
        setSeconds(result.retryAfterSeconds);
        setChallenge(result.challengeId);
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
      if (sendCode || !challenge) {
        smsAttempt.current += 1;
        getSmsConsent()?.stop();
      }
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
        {challenge ? (
          <View style={styles.codeRow}>
            {Array.from({ length: 4 }, (_, index) => (
              <View
                key={index}
                style={styles.codeBox}
                importantForAccessibility="no-hide-descendants"
                accessibilityElementsHidden
              >
                <Text style={[typography.headlineMd, styles.text]}>
                  {code[index] ?? ''}
                </Text>
              </View>
            ))}
            <TextInput
              autoFocus
              accessibilityLabel="Four-digit one-time code"
              keyboardType="number-pad"
              autoComplete={Platform.OS === 'android' ? 'sms-otp' : undefined}
              textContentType={
                Platform.OS === 'ios' ? 'oneTimeCode' : undefined
              }
              importantForAutofill="yes"
              maxLength={4}
              editable={!busy}
              value={code}
              onChangeText={value =>
                setCode(value.replace(/\D/g, '').slice(0, 4))
              }
              caretHidden
              style={styles.codeInput}
            />
          </View>
        ) : (
          <View style={styles.field}>
            <Text style={[typography.labelLg, styles.text]}>+91</Text>
            <TextInput
              accessibilityLabel="Mobile number"
              keyboardType="number-pad"
              autoComplete="tel-national"
              maxLength={10}
              editable={!busy}
              value={phone}
              onChangeText={value => setPhone(value.replace(/\D/g, ''))}
              style={[typography.bodyLg, styles.input]}
            />
          </View>
        )}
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
  codeRow: { flexDirection: 'row', gap: space.sm },
  codeBox: {
    flex: 1,
    height: 56,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  codeInput: { ...StyleSheet.absoluteFill, color: 'transparent' },
  text: { color: colors.onSurface },
  error: { color: colors.error },
});
