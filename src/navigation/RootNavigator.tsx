import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { NotificationBanner } from '../components/NotificationBanner';
import { ScreenSafeArea } from '../components/ScreenSafeArea';
import { VibeloLogo } from '../components/VibeloLogo';
import { MinimizedVideoCallOverlay } from '../components/video/MinimizedVideoCallOverlay';
import { useProfileContext } from '../context/ProfileContext';
import { CallDetailsScreen } from '../screens/calls/CallDetailsScreen';
import { SearchCallHistoryScreen } from '../screens/calls/SearchCallHistoryScreen';
import { ChatSearchScreen } from '../screens/ChatSearchScreen';
import { ChatThreadScreen } from '../screens/ChatThreadScreen';
import { CreatorProfileScreen } from '../screens/CreatorProfileScreen';
import { CreatorMediaScreen } from '../screens/profile/CreatorMediaScreen';
import { CreatorChatScreen } from '../screens/CreatorChatScreen';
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
import { PaymentFailedScreen } from '../screens/wallet/PaymentFailedScreen';
import { PaymentPendingScreen } from '../screens/wallet/PaymentPendingScreen';
import { PaymentProcessingScreen } from '../screens/wallet/PaymentProcessingScreen';
import { PaymentSuccessfulScreen } from '../screens/wallet/PaymentSuccessfulScreen';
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
      <ScreenSafeArea
        edges={['top', 'bottom', 'left', 'right']}
        style={styles.boot}>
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
          <Stack.Screen name="CreatorProfile" component={CreatorProfileScreen} />
          <Stack.Screen name="CreatorMedia" component={CreatorMediaScreen} />
          <Stack.Screen name="CreatorChat" component={CreatorChatScreen} />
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
            name="PaymentProcessing"
            component={PaymentProcessingScreen}
            options={{ gestureEnabled: false }}
          />
          <Stack.Screen
            name="PaymentSuccessful"
            component={PaymentSuccessfulScreen}
          />
          <Stack.Screen name="PaymentFailed" component={PaymentFailedScreen} />
          <Stack.Screen
            name="PaymentPending"
            component={PaymentPendingScreen}
          />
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
