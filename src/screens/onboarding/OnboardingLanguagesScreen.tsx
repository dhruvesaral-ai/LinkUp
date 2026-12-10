import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {
  OnboardingFooter,
  OnboardingStepHeader,
} from '../../components/OnboardingChrome';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { useOnboardingStep } from '../../hooks/useOnboardingStep';
import { useOnboarding } from '../../context/OnboardingContext';
import type { OnboardingStackParamList } from '../../navigation/onboardingTypes';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'Languages'>;

const LANGUAGES = [
  'English',
  'Hindi',
  'Punjabi',
  'Marathi',
  'Bengali',
  'Gujarati',
  'Tamil',
  'Telugu',
  'Malayalam',
  'Kannada',
];

export function OnboardingLanguagesScreen({ navigation }: Props) {
  const { draft, patchDraft } = useOnboarding();
  const { advance, saving } = useOnboardingStep(navigation);

  const toggleLanguage = (language: string) => {
    const exists = draft.languages.includes(language);
    const next = exists
      ? draft.languages.filter(item => item !== language)
      : [...draft.languages, language];
    patchDraft({ languages: next });
  };

  return (
    <ScreenSafeArea edges={['top', 'left', 'right']} style={styles.screen}>
      <OnboardingStepHeader
        step={5}
        total={5}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.headingBlock}>
          <Text style={[typography.headlineLg, styles.headline]}>
            Let&apos;s speak your language.
          </Text>
          <Text style={[typography.bodyMd, styles.supporting]}>
            Pick one or more languages you&apos;re comfortable chatting in.
          </Text>
        </View>

        <View style={styles.chipsWrap}>
          {LANGUAGES.map(language => {
            const active = draft.languages.includes(language);
            return (
              <Pressable
                key={language}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => toggleLanguage(language)}
                style={({ pressed }) => [
                  styles.chip,
                  active ? styles.chipActive : styles.chipIdle,
                  pressed && !active && styles.chipPressed,
                ]}>
                {active ? (
                  <MaterialIcons
                    name="check"
                    size={18}
                    color={colors.onPrimary}
                  />
                ) : null}
                <Text
                  style={[
                    typography.labelLg,
                    active ? styles.chipTextActive : styles.chipTextIdle,
                  ]}>
                  {language}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <OnboardingFooter
        loading={saving}
        disabled={draft.languages.length === 0}
        onPress={() => void advance('Complete', { languages: draft.languages })}
      />
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surface,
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
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  chip: {
    minHeight: 48,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: radii.pill,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  chipActive: {
    backgroundColor: colors.primary,
  },
  chipIdle: {
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipPressed: {
    backgroundColor: colors.surfaceSecondary,
  },
  chipTextActive: {
    color: colors.onPrimary,
  },
  chipTextIdle: {
    color: colors.onSurface,
  },
});
