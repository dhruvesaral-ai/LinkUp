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

  sendMessage(id: string, clientMessageId: string, text: string, priceCoins: number) {
    return authService.http.post<{ message: Message; access: ChatAccess }>(
      `/api/chats/${encodeURIComponent(id)}/messages`,
      {
        clientMessageId,
        text,
        priceCoins,
      },
    );
  }

  openSocket(onMessage: (message: Message) => void, onConnect: () => void) {
    const socket = io(apiOrigin, {
      auth: callback => {
        void authService.accessToken().then(
          token => callback({ token }),
          () => callback({}),
        );
      },
    });
    socket.on('chat:message', onMessage);
    socket.on('connect', onConnect);
    socket.on('disconnect', reason => {
      if (reason === 'io server disconnect') socket.connect();
    });
    return () => {
      socket.disconnect();
    };
  }
}

export const chatService = new ChatService();
