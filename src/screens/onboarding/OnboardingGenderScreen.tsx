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
import type { Gender } from '../../types';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'Gender'>;

const OPTIONS: { label: string; value: Gender; icon: string }[] = [
  { label: 'Man', value: 'man', icon: 'male' },
  { label: 'Woman', value: 'woman', icon: 'female' },
  { label: 'Non-binary', value: 'non-binary', icon: 'transgender' },
  { label: 'Other', value: 'other', icon: 'person-outline' },
  { label: 'Prefer not to say', value: 'prefer-not-to-say', icon: 'visibility-off' },
];

export function OnboardingGenderScreen({ navigation }: Props) {
  const { draft, setGender } = useOnboarding();
  const { advance, saving } = useOnboardingStep(navigation);

  return (
    <ScreenSafeArea edges={['top', 'left', 'right']} style={styles.screen}>
      <OnboardingStepHeader
        step={1}
        total={5}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.headingBlock}>
          <Text style={[typography.headlineLg, styles.headline]}>
            How do you identify?
          </Text>
          <Text style={[typography.bodyMd, styles.supporting]}>
            This helps us tailor your Vibelo experience.
          </Text>
        </View>

        <View style={styles.options} accessibilityRole="radiogroup">
          {OPTIONS.map(option => {
            const selected = draft.gender === option.value;
            return (
              <Pressable
                key={option.value}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={option.label}
                onPress={() => setGender(option.value)}
                style={({ pressed }) => [
                  styles.optionCard,
                  selected ? styles.optionSelected : styles.optionIdle,
                  pressed && !selected && styles.optionPressed,
                ]}>
                <View style={styles.optionLeft}>
                  <MaterialIcons
                    name={option.icon}
                    size={22}
                    color={
                      selected ? colors.onPrimaryLight : colors.onSurfaceVariant
                    }
                  />
                  <Text
                    style={[
                      typography.labelLg,
                      selected
                        ? styles.optionLabelSelected
                        : styles.optionLabelIdle,
                    ]}>
                    {option.label}
                  </Text>
                </View>

                <View
                  style={[
                    styles.checkDot,
                    selected ? styles.checkDotSelected : styles.checkDotIdle,
                  ]}>
                  {selected ? (
                    <MaterialIcons
                      name="check"
                      size={14}
                      color={colors.onPrimary}
                    />
                  ) : null}
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <OnboardingFooter
        loading={saving}
        disabled={!draft.gender}
        onPress={() => void advance('DateOfBirth', { gender: draft.gender })}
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
  options: {
    gap: 12,
  },
  optionCard: {
    width: '100%',
    minHeight: 60,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: radii.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optionIdle: {
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  optionSelected: {
    backgroundColor: colors.primaryLight,
    borderWidth: 2,
    borderColor: colors.primaryDark,
  },
  optionPressed: {
    backgroundColor: colors.surfaceSecondary,
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  optionLabelIdle: {
    color: colors.onSurface,
  },
  optionLabelSelected: {
    color: colors.onPrimaryLight,
  },
  checkDot: {
    width: 20,
    height: 20,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkDotIdle: {
    borderWidth: 2,
    borderColor: colors.border,
  },
  checkDotSelected: {
    backgroundColor: colors.primary,
  },
});
