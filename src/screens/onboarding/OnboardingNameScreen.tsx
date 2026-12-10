import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  OnboardingFooter,
  OnboardingStepHeader,
} from '../../components/OnboardingChrome';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { useOnboardingStep } from '../../hooks/useOnboardingStep';
import { useOnboarding } from '../../context/OnboardingContext';
import type { OnboardingStackParamList } from '../../navigation/onboardingTypes';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'Name'>;

export function OnboardingNameScreen({ navigation }: Props) {
  const { draft, patchDraft } = useOnboarding();
  const { advance, saving } = useOnboardingStep(navigation);
  const [focused, setFocused] = useState(false);

  const canContinue = draft.displayName.trim().length > 0;
  const submitName = () => {
    if (canContinue) void advance('ProfilePicture', { displayName: draft.displayName.trim() });
  };

  return (
    <ScreenSafeArea edges={['top', 'left', 'right']} style={styles.screen}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <OnboardingStepHeader
          step={3}
          total={5}
          onBack={() => navigation.goBack()}
        />

        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.headingBlock}>
            <Text style={[typography.headlineLg, styles.headline]}>
              What should we call you?
            </Text>
            <Text style={[typography.bodyMd, styles.supporting]}>
              This is how people will see you on Vibelo.
            </Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[typography.labelMd, styles.label]}>
              First name or nickname
            </Text>
            <TextInput
              value={draft.displayName}
              onChangeText={displayName => patchDraft({ displayName })}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder="Enter your name"
              placeholderTextColor={colors.muted}
              autoCapitalize="words"
              autoCorrect={false}
              maxLength={40}
              returnKeyType="done"
              onSubmitEditing={submitName}
              style={[styles.input, focused && styles.inputFocused]}
            />
            <Text style={[typography.bodySm, styles.hint]}>
              You can always update this later in your profile settings.
            </Text>
          </View>
        </ScrollView>

        <OnboardingFooter
          loading={saving}
          disabled={!canContinue}
          onPress={submitName}
        />
      </KeyboardAvoidingView>
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surface,
  },
  flex: {
    flex: 1,
  },
  content: {
    paddingHorizontal: space.pageMargin,
    paddingTop: space.lg,
    paddingBottom: space.xl,
    gap: space.lg,
  },
  headingBlock: {
    gap: space.sm,
  },
  headline: {
    color: colors.onSurface,
  },
  supporting: {
    color: colors.onSurfaceVariant,
  },
  inputGroup: {
    gap: space.sm,
  },
  label: {
    color: colors.onSurface,
  },
  input: {
    width: '100%',
    minHeight: 56,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.onSurface,
    ...typography.bodyLg,
  },
  inputFocused: {
    borderColor: colors.primaryDark,
    borderWidth: 2,
  },
  hint: {
    color: colors.onSurfaceVariant,
  },
});
