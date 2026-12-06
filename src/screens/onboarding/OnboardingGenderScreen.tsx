import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GenderOption } from '../../components/GenderOption';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { OnboardingChrome } from '../../components/OnboardingChrome';
import { PrimaryButton } from '../../components/PrimaryButton';
import { useOnboarding } from '../../context/OnboardingContext';
import { OnboardingStackParamList } from '../../navigation/onboardingTypes';
import { colors, space, type } from '../../theme/tokens';
import { Gender } from '../../types';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'Gender'>;

const options: { label: string; value: Gender; fill: 'paper' | 'lime'; tilt: number }[] =
  [
    { label: 'woman', value: 'woman', fill: 'paper', tilt: -2 },
    { label: 'man', value: 'man', fill: 'lime', tilt: 1 },
    { label: 'non-binary', value: 'non-binary', fill: 'paper', tilt: 2 },
    {
      label: 'prefer not to say',
      value: 'prefer-not-to-say',
      fill: 'lime',
      tilt: -1,
    },
  ];

export function OnboardingGenderScreen({ navigation }: Props) {
  const { draft, setGender } = useOnboarding();

  return (
    <ScreenSafeArea edges={['top', 'bottom', 'left', 'right']} style={styles.screen}>
      <OnboardingChrome step={3} total={4} />

      <View style={styles.copy}>
        <Text style={styles.headline}>How do you show up?</Text>
        <Text style={styles.lead}>
          Helps people nearby recognize you. You can change this later in
          profile.
        </Text>
      </View>

      <View style={styles.grid}>
        {options.map(option => (
          <GenderOption
            key={option.value}
            label={option.label}
            value={option.value}
            fill={option.fill}
            tilt={option.tilt}
            selected={draft.gender === option.value}
            onSelect={setGender}
          />
        ))}
      </View>

      <PrimaryButton
        label="Next"
        disabled={!draft.gender}
        onPress={() => navigation.navigate('Profile')}
      />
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
  },
  headline: {
    fontFamily: type.display,
    fontSize: 32,
    lineHeight: 36,
    color: colors.ink,
  },
  lead: {
    fontFamily: type.body,
    fontSize: 16,
    lineHeight: 23,
    color: colors.ink2,
    maxWidth: 320,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.md,
    flexGrow: 1,
    alignContent: 'flex-start',
  },
});