import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';
import { ScreenSafeArea } from '../components/ScreenSafeArea';
import { useProfileContext } from '../context/ProfileContext';
import { ChatThreadScreen } from '../screens/ChatThreadScreen';
import { CreatorPayoutScreen } from '../screens/CreatorPayoutScreen';
import { OnboardingNavigator } from './OnboardingNavigator';
import { VideoCallScreen } from '../screens/VideoCallScreen';
import { VoiceCallScreen } from '../screens/VoiceCallScreen';
import { colors } from '../theme/tokens';
import { MainTabs } from './MainTabs';
import { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const { profile, loading } = useProfileContext();

  if (loading) {
    return (
      <ScreenSafeArea edges={['top', 'bottom', 'left', 'right']} style={styles.boot}>
        <ActivityIndicator size="large" color={colors.accent} />
      </ScreenSafeArea>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        key={profile ? 'signed-in' : 'signed-out'}
        screenOptions={{ headerShown: false }}>
        {!profile ? (
          <Stack.Screen name="Onboarding" component={OnboardingNavigator} />
        ) : (
          <Stack.Screen name="Main" component={MainTabs} />
        )}
        <Stack.Screen name="ChatThread" component={ChatThreadScreen} />
        <Stack.Screen name="CreatorPayout" component={CreatorPayoutScreen} />
        <Stack.Screen
          name="VoiceCall"
          component={VoiceCallScreen}
          options={{ presentation: 'fullScreenModal' }}
        />
        <Stack.Screen
          name="VideoCall"
          component={VideoCallScreen}
          options={{ presentation: 'fullScreenModal' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  boot: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.paper,
  },
});