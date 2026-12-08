import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { NotificationBanner } from '../components/NotificationBanner';
import { ScreenSafeArea } from '../components/ScreenSafeArea';
import { useProfileContext } from '../context/ProfileContext';
import { ChatThreadScreen } from '../screens/ChatThreadScreen';
import { CreatorPayoutScreen } from '../screens/CreatorPayoutScreen';
import { OnboardingNavigator } from './OnboardingNavigator';
import { VideoCallScreen } from '../screens/VideoCallScreen';
import { VoiceCallScreen } from '../screens/VoiceCallScreen';
import {
  notificationService,
  type ForegroundBanner,
} from '../services/notification.service';
import { colors } from '../theme/tokens';
import { MainTabs } from './MainTabs';
import {
  flushPendingNotification,
  navigationRef,
  openChatFromNotification,
} from './navigationRef';
import { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const { profile, loading } = useProfileContext();
  const [banner, setBanner] = useState<ForegroundBanner | null>(null);
  const signedInRef = useRef(false);
  const isSignedIn = !loading && Boolean(profile);
  signedInRef.current = isSignedIn;

  useEffect(() => {
    const unsubscribeForeground =
      notificationService.subscribeForegroundMessages(next => {
        if (signedInRef.current) setBanner(next);
      });
    const unsubscribeOpens = notificationService.subscribeNotificationOpens(
      target => {
        openChatFromNotification(target, signedInRef.current);
      },
    );
    return () => {
      unsubscribeForeground();
      unsubscribeOpens();
    };
  }, []);

  useEffect(() => {
    if (!isSignedIn) {
      setBanner(null);
      return;
    }
    void notificationService.register();
    flushPendingNotification(true);
  }, [isSignedIn]);

  if (loading) {
    return (
      <ScreenSafeArea edges={['top', 'bottom', 'left', 'right']} style={styles.boot}>
        <ActivityIndicator size="large" color={colors.accent} />
      </ScreenSafeArea>
    );
  }

  return (
    <View style={styles.root}>
      <NavigationContainer
        ref={navigationRef}
        onReady={() => flushPendingNotification(signedInRef.current)}
      >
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
      <NotificationBanner
        banner={banner}
        onPress={item => {
          setBanner(null);
          openChatFromNotification(item.target, signedInRef.current);
        }}
        onDismiss={() => setBanner(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  boot: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.paper,
  },
});