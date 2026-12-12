import {
  getInitialNotification,
  getMessaging,
  getToken,
  onMessage,
  onNotificationOpenedApp,
  onTokenRefresh,
  registerDeviceForRemoteMessages,
  type RemoteMessage,
} from '@react-native-firebase/messaging';
import { Platform } from 'react-native';
import { requestNotifications, RESULTS } from 'react-native-permissions';
import { getActiveChatId } from '../navigation/navigationRef';
import type { RootStackParamList } from '../navigation/types';
import { authService } from './auth.service';

export type BannerVariant =
  | 'message'
  | 'incoming_call'
  | 'creator_online'
  | 'coins_credited'
  | 'connection_restored';

export type ForegroundBanner = {
  id: string;
  title: string;
  body: string;

  avatarUri?: string;
  actionLabel?: string;
} & (
  | { variant: 'incoming_call'; call: RootStackParamList['IncomingVoiceCall'] }
  | {
      variant?: Exclude<BannerVariant, 'incoming_call'>;
      target: RootStackParamList['ChatThread'];
    }
);

function parseChatTarget(
  message: RemoteMessage | null,
): RootStackParamList['ChatThread'] | null {
  const data = message?.data;
  if (!data || data.type !== 'chat_message') return null;

  const chatId = typeof data.chatId === 'string' ? data.chatId : '';
  const peerId = typeof data.peerId === 'string' ? data.peerId : '';
  if (!chatId || !peerId) return null;

  const peerName =
    typeof data.peerName === 'string' && data.peerName.trim()
      ? data.peerName
      : 'Vibelo user';
  const creatorId =
    typeof data.creatorId === 'string' && data.creatorId
      ? data.creatorId
      : undefined;

  return {
    chatId,
    peerId,
    peerName,
    creatorId,
    peerIsCreator: data.peerIsCreator === 'true',
  };
}

class NotificationService {
  private syncedToken: string | null = null;
  private lifecycleWired = false;
  private initialHandled = false;

  private platform(): 'ANDROID' | 'IOS' {
    return Platform.OS === 'ios' ? 'IOS' : 'ANDROID';
  }

  private async syncToken(token: string) {
    if (!token || this.syncedToken === token) return;
    await authService.http.put<void>('/api/me/push-tokens', {
      token,
      platform: this.platform(),
    });
    this.syncedToken = token;
  }

  private wireLifecycle() {
    if (this.lifecycleWired) return;
    this.lifecycleWired = true;

    const messaging = getMessaging();
    onTokenRefresh(messaging, token => {
      void this.syncToken(token).catch(() => undefined);
    });
    authService.onBeforeSignOut(() => this.unregister());
  }

  async register() {
    this.wireLifecycle();
    try {
      const { status } = await requestNotifications([
        'alert',
        'sound',
        'badge',
      ]);
      if (status !== RESULTS.GRANTED && status !== RESULTS.LIMITED) return;

      const messaging = getMessaging();
      if (Platform.OS === 'ios') {
        await registerDeviceForRemoteMessages(messaging);
      }
      const token = await getToken(messaging);
      await this.syncToken(token);
    } catch {
      // Push registration is best-effort and must not block sign-in or navigation.
    }
  }

  async unregister() {
    const token = this.syncedToken;
    this.syncedToken = null;
    try {
      const resolved =
        token ?? (await getToken(getMessaging()).catch(() => ''));
      if (!resolved) return;
      await authService.http.delete<void>('/api/me/push-tokens', {
        token: resolved,
      });
    } catch {
      // Best-effort cleanup so sign-out never fails offline.
    }
  }

  subscribeForegroundMessages(onBanner: (banner: ForegroundBanner) => void) {
    const messaging = getMessaging();
    return onMessage(messaging, message => {
      const target = parseChatTarget(message);
      if (!target || getActiveChatId() === target.chatId) return;

      const title = message.notification?.title ?? target.peerName;
      const body = message.notification?.body ?? 'Sent you a message';
      onBanner({
        id: message.messageId ?? `${target.chatId}:${Date.now()}`,
        title,
        body,
        target,
      });
    });
  }

  subscribeNotificationOpens(
    onOpen: (target: RootStackParamList['ChatThread']) => void,
    onVoiceInvite: (callId: string) => void,
  ) {
    const messaging = getMessaging();
    function handleOpen(message: RemoteMessage | null) {
      const data = message?.data;
      if (
        (data?.type === 'voice_invite' || data?.type === 'video_invite') &&
        typeof data.callId === 'string'
      ) {
        onVoiceInvite(data.callId);
        return;
      }
      const target = parseChatTarget(message);
      if (target) onOpen(target);
    }
    if (!this.initialHandled) {
      this.initialHandled = true;
      void getInitialNotification(messaging)
        .then(handleOpen)
        .catch(() => {});
    }

    return onNotificationOpenedApp(messaging, handleOpen);
  }

  subscribeForegroundCallInvites(onInvite: () => void) {
    return onMessage(getMessaging(), message => {
      const type = message.data?.type;
      if (type === 'voice_invite' || type === 'video_invite') onInvite();
    });
  }
}

export const notificationService = new NotificationService();
