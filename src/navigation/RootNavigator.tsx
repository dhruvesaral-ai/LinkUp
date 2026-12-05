import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useProfileContext } from '../context/ProfileContext';
import { ChatThreadScreen } from '../screens/ChatThreadScreen';
import { OnboardingScreen } from '../screens/OnboardingScreen';
import { VideoCallScreen } from '../screens/VideoCallScreen';
import { VoiceCallScreen } from '../screens/VoiceCallScreen';
import { colors } from '../theme/tokens';
import { MainTabs } from './MainTabs';
import { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const { profile, loading, saveProfile } = useProfileContext();

  if (loading) {
    return (
      <View style={styles.boot}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        key={profile ? 'signed-in' : 'signed-out'}
        screenOptions={{ headerShown: false }}>
        {!profile ? (
          <Stack.Screen name="Onboarding">
            {() => (
              <OnboardingScreen
                onComplete={async p => {
                  await saveProfile(p);
                }}
              />
            )}
          </Stack.Screen>
        ) : (
          <Stack.Screen name="Main" component={MainTabs} />
        )}
        <Stack.Screen name="ChatThread" component={ChatThreadScreen} />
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
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.paper,
  },
});