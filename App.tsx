/**
 * Vibelo — find friends nearby, chat, voice and video.
 *
 * @format
 */

import React from 'react';
import { StatusBar, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { CallsNotificationsProvider } from './src/context/CallsNotificationsContext';
import { ChatProvider } from './src/context/ChatContext';
import { MinimizedCallProvider } from './src/context/MinimizedCallContext';
import { ProfileProvider } from './src/context/ProfileContext';
import { ProfileSettingsProvider } from './src/context/ProfileSettingsContext';
import { SupportSafetyProvider } from './src/context/SupportSafetyContext';
import { ToastProvider } from './src/context/ToastContext';
import { WalletProvider } from './src/context/WalletContext';
import { ToastHost } from './src/components/system/ToastHost';
import { RootNavigator } from './src/navigation/RootNavigator';
function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <StatusBar barStyle="dark-content" />
        <ToastProvider>
          <ProfileProvider>
            <ProfileSettingsProvider>
              <SupportSafetyProvider>
                <WalletProvider>
                  <CallsNotificationsProvider>
                    <MinimizedCallProvider>
                      <ChatProvider>
                        <RootNavigator />
                        <ToastHost />
                      </ChatProvider>
                    </MinimizedCallProvider>
                  </CallsNotificationsProvider>
                </WalletProvider>
              </SupportSafetyProvider>
            </ProfileSettingsProvider>
          </ProfileProvider>
        </ToastProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});

export default App;