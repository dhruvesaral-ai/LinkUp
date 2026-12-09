import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { VibeloLogo } from '../../components/VibeloLogo';
import type { OnboardingStackParamList } from '../../navigation/onboardingTypes';
import { colors, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'Splash'>;

export function OnboardingSplashScreen({ navigation }: Props) {
  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.replace('Welcome');
    }, 900);
    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}>
      <View />

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Continue to Vibelo Welcome"
        onPress={() => navigation.replace('Welcome')}
        style={styles.brandBlock}>
        <VibeloLogo width={176} />
        <Text style={[typography.bodyMd, styles.tagline]}>
          Good conversations. Better connections.
        </Text>
      </Pressable>

      <View
        accessibilityRole="progressbar"
        accessibilityLabel="Loading Vibelo"
        style={styles.loaderWrap}>
        <ActivityIndicator size="small" color={colors.primaryDark} />
      </View>
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.pageMargin,
    paddingVertical: 48,
  },
  brandBlock: {
    alignItems: 'center',
    gap: space.md,
  },
  tagline: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  loaderWrap: {
    paddingBottom: space.md,
  },
});
