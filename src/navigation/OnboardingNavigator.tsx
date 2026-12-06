import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { OnboardingProvider } from '../context/OnboardingContext';
import { OnboardingGenderScreen } from '../screens/onboarding/OnboardingGenderScreen';
import { OnboardingLocationScreen } from '../screens/onboarding/OnboardingLocationScreen';
import { OnboardingProfileScreen } from '../screens/onboarding/OnboardingProfileScreen';
import { OnboardingWelcomeScreen } from '../screens/onboarding/OnboardingWelcomeScreen';
import { OnboardingStackParamList } from './onboardingTypes';

const Stack = createNativeStackNavigator<OnboardingStackParamList>();

export function OnboardingNavigator() {
  return (
    <OnboardingProvider>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          gestureEnabled: false,
        }}>
        <Stack.Screen name="Welcome" component={OnboardingWelcomeScreen} />
        <Stack.Screen name="Location" component={OnboardingLocationScreen} />
        <Stack.Screen name="Gender" component={OnboardingGenderScreen} />
        <Stack.Screen name="Profile" component={OnboardingProfileScreen} />
      </Stack.Navigator>
    </OnboardingProvider>
  );
}