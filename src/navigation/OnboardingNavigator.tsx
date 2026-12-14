import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { OnboardingProvider } from '../context/OnboardingContext';
import { OnboardingCompleteScreen } from '../screens/onboarding/OnboardingCompleteScreen';
import { OnboardingDateOfBirthScreen } from '../screens/onboarding/OnboardingDateOfBirthScreen';
import { OnboardingGenderScreen } from '../screens/onboarding/OnboardingGenderScreen';
import { OnboardingLanguagesScreen } from '../screens/onboarding/OnboardingLanguagesScreen';
import { OnboardingLocationScreen } from '../screens/onboarding/OnboardingLocationScreen';
import { OnboardingNameScreen } from '../screens/onboarding/OnboardingNameScreen';
import { OnboardingProfilePictureScreen } from '../screens/onboarding/OnboardingProfilePictureScreen';
import { OnboardingSplashScreen } from '../screens/onboarding/OnboardingSplashScreen';
import { OnboardingWelcomeScreen } from '../screens/onboarding/OnboardingWelcomeScreen';
import { CreatorLoginScreen } from '../screens/onboarding/CreatorLoginScreen';
import { CreatorOnboardingMediaScreen } from '../screens/CreatorMediaScreen';
import { OnboardingStackParamList } from './onboardingTypes';

const Stack = createNativeStackNavigator<OnboardingStackParamList>();

export function OnboardingNavigator() {
  return (
    <OnboardingProvider>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          gestureEnabled: false,
        }}>
        <Stack.Screen name="Splash" component={OnboardingSplashScreen} />
        <Stack.Screen name="Welcome" component={OnboardingWelcomeScreen} />
        <Stack.Screen name="CreatorLogin" component={CreatorLoginScreen} />
        <Stack.Screen name="CreatorMedia" component={CreatorOnboardingMediaScreen} />
        <Stack.Screen name="Location" component={OnboardingLocationScreen} />
        <Stack.Screen name="Gender" component={OnboardingGenderScreen} />
        <Stack.Screen
          name="DateOfBirth"
          component={OnboardingDateOfBirthScreen}
        />
        <Stack.Screen name="Name" component={OnboardingNameScreen} />
        <Stack.Screen
          name="ProfilePicture"
          component={OnboardingProfilePictureScreen}
        />
        <Stack.Screen name="Languages" component={OnboardingLanguagesScreen} />
        <Stack.Screen name="Complete" component={OnboardingCompleteScreen} />
      </Stack.Navigator>
    </OnboardingProvider>
  );
}
