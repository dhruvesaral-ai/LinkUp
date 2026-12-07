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

type ConversationPreview = Conversation & {
  peer: Pick<Person, 'id' | 'displayName' | 'avatarUrl'>;
  lastMessage: Message | null;
};

export class ChatService {
  listConversations(before?: string) {
    const query = before ? `?before=${encodeURIComponent(before)}` : '';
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
    return authService.http.get<{
      conversation: Conversation;
      canSend: boolean;
      remainingMessages: number | null;
      messageLimit: number | null;
      passExpiresAt: string | null;
    }>(`/api/chats/${encodeURIComponent(id)}`);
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

  sendMessage(id: string, clientMessageId: string, text: string) {
    return authService.http.post<{ message: Message }>(
      `/api/chats/${encodeURIComponent(id)}/messages`,
      {
        clientMessageId,
        text,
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
