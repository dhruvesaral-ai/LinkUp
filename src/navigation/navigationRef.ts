import { createNavigationContainerRef } from '@react-navigation/native';
import type { RootStackParamList } from './types';

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

let pendingChatTarget: RootStackParamList['ChatThread'] | null = null;

export function getActiveChatId(): string | undefined {
  if (!navigationRef.isReady()) return undefined;
  const route = navigationRef.getCurrentRoute();
  if (route?.name !== 'ChatThread') return undefined;
  return (route.params as RootStackParamList['ChatThread'] | undefined)?.chatId;
}

export function openChatFromNotification(
  target: RootStackParamList['ChatThread'],
  canNavigate: boolean,
) {
  if (canNavigate && navigationRef.isReady()) {
    pendingChatTarget = null;
    if (getActiveChatId() === target.chatId) return;
    navigationRef.navigate('ChatThread', target);
    return;
  }
  pendingChatTarget = target;
}

export function flushPendingNotification(canNavigate: boolean) {
  if (!canNavigate || !pendingChatTarget || !navigationRef.isReady()) return;
  const target = pendingChatTarget;
  pendingChatTarget = null;
  if (getActiveChatId() === target.chatId) return;
  navigationRef.navigate('ChatThread', target);
}
