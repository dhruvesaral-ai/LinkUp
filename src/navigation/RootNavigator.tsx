import { chatService } from '../services/chat.service';
import { voiceCallService } from '../services/voice-call.service';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { NotificationBanner } from '../components/NotificationBanner';
import { ScreenSafeArea } from '../components/ScreenSafeArea';
import { VibeloLogo } from '../components/VibeloLogo';
import { MinimizedVideoCallOverlay } from '../components/video/MinimizedVideoCallOverlay';
import { useCallsNotifications } from '../context/CallsNotificationsContext';
import { useProfileContext } from '../context/ProfileContext';
import { CallDetailsScreen } from '../screens/calls/CallDetailsScreen';
import { SearchCallHistoryScreen } from '../screens/calls/SearchCallHistoryScreen';
import { ChatSearchScreen } from '../screens/ChatSearchScreen';
import { ChatThreadScreen } from '../screens/ChatThreadScreen';
import { CreatorProfileScreen } from '../screens/CreatorProfileScreen';
import { CreatorMediaScreen } from '../screens/CreatorMediaScreen';
import { NotificationCentreScreen } from '../screens/notifications/NotificationCentreScreen';
import { NotificationPermissionScreen } from '../screens/notifications/NotificationPermissionScreen';
import { NotificationPreferencesScreen } from '../screens/notifications/NotificationPreferencesScreen';
import { AboutVibeloScreen } from '../screens/profile/AboutVibeloScreen';
import { AccountDeletionSubmittedScreen } from '../screens/profile/AccountDeletionSubmittedScreen';
import { AccountSettingsScreen } from '../screens/profile/AccountSettingsScreen';
import { BlockedAccountsScreen } from '../screens/profile/BlockedAccountsScreen';
import { DeleteAccountScreen } from '../screens/profile/DeleteAccountScreen';
import { EditProfileScreen } from '../screens/profile/EditProfileScreen';
import { FavouriteCreatorsScreen } from '../screens/profile/FavouriteCreatorsScreen';
import { LanguagePreferencesProfileScreen } from '../screens/profile/LanguagePreferencesProfileScreen';
import { LocationPreferencesScreen } from '../screens/profile/LocationPreferencesScreen';
import { PhotoCropPreviewScreen } from '../screens/profile/PhotoCropPreviewScreen';
import { PrivacySafetyScreen } from '../screens/profile/PrivacySafetyScreen';
import { ReceivedPhotoViewerScreen } from '../screens/ReceivedPhotoViewerScreen';
import { AccountRestrictedScreen } from '../screens/safety/AccountRestrictedScreen';
import { CommunityGuidelinesScreen } from '../screens/safety/CommunityGuidelinesScreen';
import { ReportDetailsScreen } from '../screens/safety/ReportDetailsScreen';
import { ReportSubmittedScreen } from '../screens/safety/ReportSubmittedScreen';
import { RequestAccountReviewScreen } from '../screens/safety/RequestAccountReviewScreen';
import { SafetyCentreScreen } from '../screens/safety/SafetyCentreScreen';
import { SendPhotoPreviewScreen } from '../screens/SendPhotoPreviewScreen';
import { AppFeedbackScreen } from '../screens/support/AppFeedbackScreen';
import { ContactSupportScreen } from '../screens/support/ContactSupportScreen';
import { FaqScreen } from '../screens/support/FaqScreen';
import { HelpArticleScreen } from '../screens/support/HelpArticleScreen';
import { HelpSupportCentreScreen } from '../screens/support/HelpSupportCentreScreen';
import { MySupportTicketsScreen } from '../screens/support/MySupportTicketsScreen';
import { SupportRequestSubmittedScreen } from '../screens/support/SupportRequestSubmittedScreen';
import { SupportTicketDetailsScreen } from '../screens/support/SupportTicketDetailsScreen';
import { DesignSystemScreen } from '../screens/system/DesignSystemScreen';
import { SystemStateScreen } from '../screens/system/SystemStateScreen';
import { CameraMicPermissionScreen } from '../screens/video/CameraMicPermissionScreen';
import { IncomingVideoCallScreen } from '../screens/video/IncomingVideoCallScreen';
import { PreCallCameraPreviewScreen } from '../screens/video/PreCallCameraPreviewScreen';
import { CallOutcomeScreen } from '../screens/voice/CallOutcomeScreen';
import { BuyCoinsScreen } from '../screens/wallet/BuyCoinsScreen';
import { HowCoinsWorkScreen } from '../screens/wallet/HowCoinsWorkScreen';
import { MyWalletScreen } from '../screens/wallet/MyWalletScreen';
import { PaymentSupportScreen } from '../screens/wallet/PaymentSupportScreen';
import { RefundDetailsScreen } from '../screens/wallet/RefundDetailsScreen';
import { TransactionDetailsScreen } from '../screens/wallet/TransactionDetailsScreen';
import { TransactionHistoryScreen } from '../screens/wallet/TransactionHistoryScreen';
import { IncomingVoiceCallScreen } from '../screens/voice/IncomingVoiceCallScreen';
import { MicrophonePermissionScreen } from '../screens/voice/MicrophonePermissionScreen';
import { OnboardingNavigator } from './OnboardingNavigator';
import { VideoCallScreen } from '../screens/VideoCallScreen';
import { VoiceCallScreen } from '../screens/VoiceCallScreen';
import {
  notificationService,
  type ForegroundBanner,
} from '../services/notification.service';
import { colors, space, typography } from '../theme/tokens';
import { MainTabs } from './MainTabs';
import {
  flushPendingNotification,
  navigationRef,
  openChatFromNotification,
} from './navigationRef';
import { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const { refreshNotifications } = useCallsNotifications();
  const { profile, loading, account } = useProfileContext();
  const isCreator = account?.creatorProfile?.isActive === true;
  const [banner, setBanner] = useState<ForegroundBanner | null>(null);
  const signedInRef = useRef(false);
  const openedVoiceCallId = useRef<string | undefined>(undefined);
  const refreshIncomingCalls = useRef<(() => void) | undefined>(undefined);
  const isSignedIn = !loading && Boolean(profile);
  signedInRef.current = isSignedIn;

  useEffect(() => {
    const unsubscribeForeground =
      notificationService.subscribeForegroundMessages(next => {
        if (signedInRef.current)
          setBanner(prev => (prev?.variant === 'incoming_call' ? prev : next));
      });
    const unsubscribeOpens = notificationService.subscribeNotificationOpens(
      target => {
        openChatFromNotification(target, signedInRef.current);
      },
      callId => {
        openedVoiceCallId.current = callId;
        refreshIncomingCalls.current?.();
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

  useEffect(() => {
    if (!isSignedIn) return;
    let running = false;
    let recheck = false;
    let stopped = false;
    let connected = false;
    let lastShown: string | undefined;
    async function checkIncoming() {
      if (
        stopped ||
        AppState.currentState !== 'active' ||
        !navigationRef.isReady()
      )
        return;
      const screen = navigationRef.getCurrentRoute()?.name;
      if (
        screen === 'VoiceCall' ||
        screen === 'IncomingVoiceCall' ||
        screen === 'VideoCall'
      )
        return;
      if (running) {
        recheck = true;
        return;
      }
      running = true;
      try {
        const { calls } = await voiceCallService.listIncoming();
        if (
          stopped ||
          AppState.currentState !== 'active' ||
          !navigationRef.isReady()
        )
          return;
        const currentScreen = navigationRef.getCurrentRoute()?.name;
        if (
          currentScreen === 'VoiceCall' ||
          currentScreen === 'IncomingVoiceCall' ||
          currentScreen === 'VideoCall'
        )
          return;
        const openedId = openedVoiceCallId.current;
        openedVoiceCallId.current = undefined;
        const available = calls.filter(
          entry =>
            (entry.id !== lastShown || entry.id === openedId) &&
            Date.parse(entry.expiresAt) > Date.now(),
        );
        const call =
          available.find(entry => entry.id === openedId) ?? available[0];
        if (!call) return;
        lastShown = call.id;
        const params: RootStackParamList['IncomingVoiceCall'] = {
          mode: call.media === 'VIDEO' ? 'video' : 'voice',
          callId: call.id,
          callerId: call.callerId,
          peerName: call.caller?.displayName ?? 'Vibelo user',
          peerAvatar: call.caller?.avatarUrl ?? undefined,
          expiresAt: call.expiresAt,
        };
        if (openedId === call.id) {
          setBanner(null);
          navigationRef.navigate('IncomingVoiceCall', params);
        } else {
          setBanner({
            id: call.id,
            variant: 'incoming_call',
            call: params,
            title: params.peerName,
            body:
              params.mode === 'video'
                ? 'Incoming video call'
                : 'Incoming voice call',
            avatarUri: params.peerAvatar,
            actionLabel: 'View call',
          });
        }
      } catch {
        // A temporary connection failure will be retried on the next check.
      } finally {
        running = false;
        if (recheck) {
          recheck = false;
          void checkIncoming();
        }
      }
    }
    const closeSocket = chatService.openSocket(
      () => void refreshNotifications(),
      online => {
        connected = online;
        if (online) void checkIncoming();
      },
      () => void checkIncoming(),
    );
    const timer = setInterval(() => {
      if (!connected) void checkIncoming();
    }, 15_000);
    const subscription = AppState.addEventListener(
      'change',
      () => void checkIncoming(),
    );
    const refresh = () => void checkIncoming();
    refreshIncomingCalls.current = refresh;
    const unsubscribePush =
      notificationService.subscribeForegroundCallInvites(refresh);
    void checkIncoming();
    return () => {
      stopped = true;
      closeSocket();
      clearInterval(timer);
      subscription.remove();
      unsubscribePush();
      refreshIncomingCalls.current = undefined;
    };
  }, [isSignedIn, refreshNotifications]);

  useEffect(() => {
    if (banner?.variant !== 'incoming_call') return;
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    const check = async () => {
      try {
        const { call } = await voiceCallService.getCall(banner.id);
        if (active && call.status !== 'RINGING') {
          setBanner(current => (current === banner ? null : current));
          return;
        }
      } catch {
        // Expiry still dismisses the invite if connectivity is lost.
      }
      if (active) timer = setTimeout(check, 2500);
    };
    timer = setTimeout(check, 2500);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [banner]);

  if (loading) {
    return (
      <ScreenSafeArea
        edges={['top', 'bottom', 'left', 'right']}
        style={styles.boot}
      >
        <View />
        <View style={styles.bootBrand}>
          <VibeloLogo width={180} />
          <Text style={[typography.bodyMd, styles.bootTagline]}>
            Good conversations. Better connections.
          </Text>
        </View>
        <ActivityIndicator size="large" color={colors.primaryDark} />
      </ScreenSafeArea>
    );
  }

  return (
    <View style={styles.root}>
      <NavigationContainer
        ref={navigationRef}
        onReady={() => {
          flushPendingNotification(signedInRef.current);
          refreshIncomingCalls.current?.();
        }}
      >
        <Stack.Navigator
          key={profile ? 'signed-in' : 'signed-out'}
          screenOptions={{ headerShown: false }}
        >
          {!profile ? (
            <Stack.Screen name="Onboarding" component={OnboardingNavigator} />
          ) : (
            <Stack.Screen name="Main" component={MainTabs} />
          )}
          {!isCreator && <Stack.Screen
            name="CreatorProfile"
            component={CreatorProfileScreen}
          />}
          {isCreator && <Stack.Screen name="CreatorMedia" component={CreatorMediaScreen} />}
          <Stack.Screen name="ChatSearch" component={ChatSearchScreen} />
          <Stack.Screen name="ChatThread" component={ChatThreadScreen} />
          <Stack.Screen
            name="SendPhotoPreview"
            component={SendPhotoPreviewScreen}
          />
          <Stack.Screen
            name="ReceivedPhotoViewer"
            component={ReceivedPhotoViewerScreen}
            options={{ presentation: 'fullScreenModal' }}
          />
          <Stack.Screen
            name="MicrophonePermission"
            component={MicrophonePermissionScreen}
            options={{ presentation: 'fullScreenModal' }}
          />
          <Stack.Screen
            name="IncomingVoiceCall"
            component={IncomingVoiceCallScreen}
            options={{ presentation: 'fullScreenModal' }}
          />
          <Stack.Screen
            name="VoiceCall"
            component={VoiceCallScreen}
            options={{ presentation: 'fullScreenModal' }}
          />
          <Stack.Screen
            name="CallOutcome"
            component={CallOutcomeScreen}
            options={{ presentation: 'fullScreenModal' }}
          />
          <Stack.Screen
            name="CameraMicPermission"
            component={CameraMicPermissionScreen}
            options={{ presentation: 'fullScreenModal' }}
          />
          <Stack.Screen
            name="PreCallCameraPreview"
            component={PreCallCameraPreviewScreen}
            options={{ presentation: 'fullScreenModal' }}
          />
          <Stack.Screen
            name="IncomingVideoCall"
            component={IncomingVideoCallScreen}
            options={{ presentation: 'fullScreenModal' }}
          />
          <Stack.Screen
            name="VideoCall"
            component={VideoCallScreen}
            options={{ presentation: 'fullScreenModal' }}
          />
          <Stack.Screen name="MyWallet" component={MyWalletScreen} />
          <Stack.Screen name="BuyCoins" component={BuyCoinsScreen} />
          <Stack.Screen
            name="TransactionHistory"
            component={TransactionHistoryScreen}
          />
          <Stack.Screen
            name="TransactionDetails"
            component={TransactionDetailsScreen}
          />
          <Stack.Screen name="RefundDetails" component={RefundDetailsScreen} />
          <Stack.Screen name="HowCoinsWork" component={HowCoinsWorkScreen} />
          <Stack.Screen
            name="PaymentSupport"
            component={PaymentSupportScreen}
          />
          <Stack.Screen name="CallDetails" component={CallDetailsScreen} />
          <Stack.Screen
            name="SearchCallHistory"
            component={SearchCallHistoryScreen}
          />
          <Stack.Screen
            name="NotificationCentre"
            component={NotificationCentreScreen}
          />
          <Stack.Screen
            name="NotificationPermission"
            component={NotificationPermissionScreen}
          />
          <Stack.Screen
            name="NotificationPreferences"
            component={NotificationPreferencesScreen}
          />
          <Stack.Screen name="EditProfile" component={EditProfileScreen} />
          <Stack.Screen
            name="PhotoCropPreview"
            component={PhotoCropPreviewScreen}
            options={{ presentation: 'fullScreenModal' }}
          />
          <Stack.Screen
            name="FavouriteCreators"
            component={FavouriteCreatorsScreen}
          />
          <Stack.Screen
            name="LanguagePreferencesProfile"
            component={LanguagePreferencesProfileScreen}
          />
          <Stack.Screen
            name="LocationPreferences"
            component={LocationPreferencesScreen}
          />
          <Stack.Screen name="PrivacySafety" component={PrivacySafetyScreen} />
          <Stack.Screen
            name="BlockedAccounts"
            component={BlockedAccountsScreen}
          />
          <Stack.Screen
            name="AccountSettings"
            component={AccountSettingsScreen}
          />
          <Stack.Screen name="DeleteAccount" component={DeleteAccountScreen} />
          <Stack.Screen
            name="AccountDeletionSubmitted"
            component={AccountDeletionSubmittedScreen}
            options={{ gestureEnabled: false }}
          />
          <Stack.Screen name="AboutVibelo" component={AboutVibeloScreen} />
          <Stack.Screen
            name="HelpSupportCentre"
            component={HelpSupportCentreScreen}
          />
          <Stack.Screen name="Faq" component={FaqScreen} />
          <Stack.Screen name="HelpArticle" component={HelpArticleScreen} />
          <Stack.Screen
            name="ContactSupport"
            component={ContactSupportScreen}
          />
          <Stack.Screen
            name="SupportRequestSubmitted"
            component={SupportRequestSubmittedScreen}
          />
          <Stack.Screen
            name="MySupportTickets"
            component={MySupportTicketsScreen}
          />
          <Stack.Screen
            name="SupportTicketDetails"
            component={SupportTicketDetailsScreen}
          />
          <Stack.Screen name="ReportDetails" component={ReportDetailsScreen} />
          <Stack.Screen
            name="ReportSubmitted"
            component={ReportSubmittedScreen}
          />
          <Stack.Screen name="SafetyCentre" component={SafetyCentreScreen} />
          <Stack.Screen
            name="CommunityGuidelines"
            component={CommunityGuidelinesScreen}
          />
          <Stack.Screen
            name="AccountRestricted"
            component={AccountRestrictedScreen}
          />
          <Stack.Screen
            name="RequestAccountReview"
            component={RequestAccountReviewScreen}
          />
          <Stack.Screen name="AppFeedback" component={AppFeedbackScreen} />
          <Stack.Screen
            name="SystemState"
            component={SystemStateScreen}
            options={{ presentation: 'fullScreenModal' }}
          />
          <Stack.Screen name="DesignSystem" component={DesignSystemScreen} />
        </Stack.Navigator>
      </NavigationContainer>
      <MinimizedVideoCallOverlay />
      <NotificationBanner
        banner={banner}
        onPress={item => {
          setBanner(null);
          if (item.variant === 'incoming_call') {
            if (
              signedInRef.current &&
              Date.parse(item.call.expiresAt) > Date.now()
            ) {
              navigationRef.navigate('IncomingVoiceCall', item.call);
            }
          } else {
            openChatFromNotification(item.target, signedInRef.current);
          }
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
    justifyContent: 'space-between',
    paddingVertical: 48,
    paddingHorizontal: space.pageMargin,
    backgroundColor: colors.surface,
  },
  bootBrand: {
    alignItems: 'center',
    gap: space.md,
  },
  bootTagline: {
    color: colors.onSurfaceVariant,
  },
});
