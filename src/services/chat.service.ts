import { io } from 'socket.io-client';
import type { Person } from './account.service';
import { authService } from './auth.service';
import { apiOrigin } from './config';

export type Message = {
  id: string;
  conversationId: string;
  senderId: string;
  clientMessageId: string;
  text: string;
  chargedCoins: number;
  hasPhoto?: boolean;
  sequence: number;
  createdAt: string;
};

type Conversation = {
  id: string;
  kind: 'DIRECT' | 'CREATOR';
  firstUserId: string;
  secondUserId: string;
  updatedAt: string;
};

export type ConversationPreview = Conversation & {
  peer: Pick<Person, 'id' | 'displayName' | 'avatarUrl'> & {
    isCreator?: boolean;
    isOnline?: boolean | null;
    isVerified?: boolean;
  };
  lastMessage: Message | null;
};

export type ChatAccess = {
  canSend: boolean;
  priceCoins: number | null;
  photoPriceCoins?: number | null;
  balance: number;
};

export function createClientMessageId() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, character => {
    const nibble = Math.floor(Math.random() * 16);
    return (character === 'x' ? nibble : (nibble & 3) | 8).toString(16);
  });
}

export class ChatService {
  listConversations(before?: string, search?: string) {
    const params = new URLSearchParams();
    if (before) params.set('before', before);
    if (search) params.set('q', search);
    const query = params.toString() ? `?${params.toString()}` : '';
    return authService.http.get<{
      conversations: ConversationPreview[];
      nextCursor: string | null;
    }>(`/api/chats${query}`);
  }

  openChat(peerId: string, kind?: Conversation['kind']) {
    return authService.http.post<{ conversation: Conversation }>('/api/chats', {
      peerId,
      ...(kind ? { kind } : {}),
    });
  }

  getConversation(id: string) {
    return authService.http.get<ChatAccess & { conversation: Conversation }>(
      `/api/chats/${encodeURIComponent(id)}`,
    );
  }

  listMessages(
    id: string,
    cursor?: { direction: 'before' | 'after'; id: string },
  ) {
    const query = cursor
      ? `?${cursor.direction}=${encodeURIComponent(cursor.id)}`
      : '';
    return authService.http.get<{
      messages: Message[];
      nextCursor: string | null;
    }>(`/api/chats/${encodeURIComponent(id)}/messages${query}`);
  }

  sendMessage(
    id: string,
    clientMessageId: string,
    text: string,
    priceCoins: number,
  ) {
    return authService.http.post<{ message: Message; access: ChatAccess }>(
      `/api/chats/${encodeURIComponent(id)}/messages`,
      {
        clientMessageId,
        text,
        priceCoins,
      },
    );
  }

  sendPhoto(
    id: string,
    clientMessageId: string,
    uri: string,
    priceCoins: number,
  ) {
    const query = new URLSearchParams({
      clientMessageId,
      priceCoins: String(priceCoins),
    });
    const form = new FormData();
    form.append('file', {
      uri,
      name: 'photo',
      type: 'application/octet-stream',
    });
    return authService.http.post<{ message: Message; access: ChatAccess }>(
      `/api/chats/${encodeURIComponent(id)}/photos?${query}`,
      form,
    );
  }

  photoSource(message: Message, token: string) {
    return {
      uri: `${apiOrigin}/api/chats/${message.conversationId}/messages/${message.id}/photo`,
      headers: { Authorization: `Bearer ${token}` },
    };
  }

  openSocket(
    onMessage: ((message: Message) => void) | undefined,
    onConnectionChange: (connected: boolean) => void,
    onVoiceInvite?: () => void,
  ) {
    const socket = io(apiOrigin, {
      auth: callback => {
        void authService.accessToken().then(
          token => callback({ token }),
          () => callback({}),
        );
      },
    });
    let authRetry: ReturnType<typeof setTimeout> | undefined;
    if (onMessage) socket.on('chat:message', onMessage);
    if (onVoiceInvite) socket.on('voice:invite', onVoiceInvite);
    socket.on('connect', () => onConnectionChange(true));
    socket.on('connect_error', () => {
      onConnectionChange(false);
      if (!socket.active) {
        clearTimeout(authRetry);
        authRetry = setTimeout(() => socket.connect(), 5_000);
      }
    });
    socket.on('disconnect', reason => {
      onConnectionChange(false);
      if (reason === 'io server disconnect') socket.connect();
    });
    return () => {
      clearTimeout(authRetry);
      socket.removeAllListeners();
      socket.disconnect();
    };
  }
}

export const chatService = new ChatService();
