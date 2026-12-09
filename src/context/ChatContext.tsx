import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  CHAT_CAFE_PHOTO,
  MOCK_CREATORS,
  type ChatBubbleItem,
  type CreatorStatus,
} from '../data/mockCreators';
import { useWallet } from './WalletContext';

export type ThreadMessage = ChatBubbleItem & {
  failed?: boolean;
  chargedCoins?: number;
};

export type ChatConversation = {
  id: string;
  creatorId: string;
  peerName: string;
  peerAvatarUri: string;
  peerVerified: boolean;
  peerStatus: CreatorStatus;
  lastMessageText: string;
  lastMessageTime: string;
  unreadCount: number;
  muted: boolean;
  blocked: boolean;
  hasSentPaidMessage: boolean;
  showTypingIndicator?: boolean;
};

type ChatContextValue = {
  conversations: ChatConversation[];
  messagesByChat: Record<string, ThreadMessage[]>;
  sendTextMessage: (
    chatId: string,
    text: string,
    costCoins: number,
  ) => { ok: true } | { ok: false; reason: 'insufficient_coins' };
  retryFailedMessage: (chatId: string, messageId: string) => void;
  sendPhotoMessage: (
    chatId: string,
    photoUri: string,
    caption: string | undefined,
    costCoins: number,
  ) => { ok: true } | { ok: false; reason: 'insufficient_coins' };
  markThreadRead: (chatId: string) => void;
  toggleMuteThread: (chatId: string) => void;
  clearThreadMessages: (chatId: string) => void;
  blockCreator: (chatId: string) => void;
  ensureConversationForCreator: (creatorId: string) => ChatConversation;
};

const ananya = MOCK_CREATORS[0];
const aarav = MOCK_CREATORS[1];
const meera = MOCK_CREATORS[2];
const kabir = MOCK_CREATORS[3];

const INITIAL_CONVERSATIONS: ChatConversation[] = [
  {
    id: `chat-${ananya.id}`,
    creatorId: ananya.id,
    peerName: ananya.fullName,
    peerAvatarUri: ananya.photos[0],
    peerVerified: ananya.isVerified,
    peerStatus: 'online',
    lastMessageText: 'Same here! Just sketching at my favourite...',
    lastMessageTime: '7:46 PM',
    unreadCount: 2,
    muted: false,
    blocked: false,
    hasSentPaidMessage: true,
    showTypingIndicator: true,
  },
  {
    id: `chat-${aarav.id}`,
    creatorId: aarav.id,
    peerName: aarav.fullName,
    peerAvatarUri: aarav.photos[0],
    peerVerified: aarav.isVerified,
    peerStatus: 'online',
    lastMessageText: 'Did you get a chance to check out that track?',
    lastMessageTime: '5:18 PM',
    unreadCount: 1,
    muted: false,
    blocked: false,
    hasSentPaidMessage: true,
  },
  {
    id: `chat-${meera.id}`,
    creatorId: meera.id,
    peerName: meera.fullName,
    peerAvatarUri: meera.photos[0],
    peerVerified: meera.isVerified,
    peerStatus: 'online',
    lastMessageText: 'Thank you for the great conversation today!',
    lastMessageTime: 'Yesterday',
    unreadCount: 0,
    muted: false,
    blocked: false,
    hasSentPaidMessage: false,
  },
  {
    id: `chat-${kabir.id}`,
    creatorId: kabir.id,
    peerName: kabir.fullName,
    peerAvatarUri: kabir.photos[0],
    peerVerified: kabir.isVerified,
    peerStatus: 'offline',
    lastMessageText: "Let's catch up over a call this weekend.",
    lastMessageTime: 'Tue',
    unreadCount: 0,
    muted: false,
    blocked: false,
    hasSentPaidMessage: true,
  },
];

const INITIAL_MESSAGES: Record<string, ThreadMessage[]> = {
  [`chat-${ananya.id}`]: [
    {
      id: 'ananya-1',
      sender: 'creator',
      text: "Hey! Glad you stopped by. How's your evening going so far?",
      timeLabel: '7:42 PM',
    },
    {
      id: 'ananya-2',
      sender: 'user',
      text: 'Pretty good! Finally wrapped up work and grabbed a coffee. Loved your voice intro about indie music.',
      timeLabel: '7:44 PM',
      read: true,
    },
    {
      id: 'ananya-3',
      sender: 'creator',
      photoUri: CHAT_CAFE_PHOTO,
      text: 'Same here! Just sketching at my favourite corner spot in Bandra.',
      timeLabel: '7:46 PM',
    },
  ],
  [`chat-${aarav.id}`]: [
    {
      id: 'aarav-1',
      sender: 'creator',
      text: 'Did you get a chance to check out that track?',
      timeLabel: '5:18 PM',
    },
    {
      id: 'aarav-2',
      sender: 'user',
      text: 'Yes! Listening to it on my evening walk right now — the synth bridge is so good.',
      timeLabel: '5:21 PM',
      failed: true,
      chargedCoins: aarav.rates.chatCoins,
    },
  ],
  [`chat-${meera.id}`]: [
    {
      id: 'meera-1',
      sender: 'creator',
      text: 'Thank you for the great conversation today! Say hi anytime.',
      timeLabel: 'Yesterday',
    },
  ],
  [`chat-${kabir.id}`]: [
    {
      id: 'kabir-1',
      sender: 'creator',
      text: "Let's catch up over a call this weekend when you're free!",
      timeLabel: '6:15 PM',
    },
    {
      id: 'kabir-2',
      sender: 'user',
      text: "Sounds like a plan! Ping me whenever you're around on Saturday.",
      timeLabel: '6:20 PM',
      read: true,
    },
  ],
};

const ChatContext = createContext<ChatContextValue | null>(null);

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const { balance, spendCoins } = useWallet();
  const [conversations, setConversations] = useState<ChatConversation[]>(
    INITIAL_CONVERSATIONS,
  );
  const [messagesByChat, setMessagesByChat] =
    useState<Record<string, ThreadMessage[]>>(INITIAL_MESSAGES);

  const sendTextMessage = useCallback(
    (chatId: string, text: string, costCoins: number) => {
      if (balance < costCoins) {
        return { ok: false as const, reason: 'insufficient_coins' as const };
      }
      spendCoins(costCoins);

      const nextMessage: ThreadMessage = {
        id: `local-${Date.now()}`,
        sender: 'user',
        text,
        timeLabel: 'Just now',
        read: false,
        chargedCoins: costCoins,
      };

      setMessagesByChat(current => ({
        ...current,
        [chatId]: [...(current[chatId] ?? []), nextMessage],
      }));
      setConversations(current =>
        current.map(conv =>
          conv.id === chatId
            ? {
                ...conv,
                lastMessageText: text,
                lastMessageTime: 'Just now',
                unreadCount: 0,
                hasSentPaidMessage: true,
              }
            : conv,
        ),
      );
      return { ok: true as const };
    },
    [balance, spendCoins],
  );

  const retryFailedMessage = useCallback((chatId: string, messageId: string) => {
    setMessagesByChat(current => {
      const list = current[chatId] ?? [];
      return {
        ...current,
        [chatId]: list.map(item =>
          item.id === messageId
            ? { ...item, failed: false, read: true, timeLabel: 'Just now' }
            : item,
        ),
      };
    });
  }, []);

  const sendPhotoMessage = useCallback(
    (
      chatId: string,
      photoUri: string,
      caption: string | undefined,
      costCoins: number,
    ) => {
      if (balance < costCoins) {
        return { ok: false as const, reason: 'insufficient_coins' as const };
      }
      spendCoins(costCoins);

      const trimmedCaption = caption?.trim() || undefined;
      const nextMessage: ThreadMessage = {
        id: `photo-${Date.now()}`,
        sender: 'user',
        photoUri,
        text: trimmedCaption,
        timeLabel: 'Just now',
        read: false,
        chargedCoins: costCoins,
      };

      setMessagesByChat(current => ({
        ...current,
        [chatId]: [...(current[chatId] ?? []), nextMessage],
      }));
      setConversations(current =>
        current.map(conv =>
          conv.id === chatId
            ? {
                ...conv,
                lastMessageText: trimmedCaption || 'Sent a photo',
                lastMessageTime: 'Just now',
                unreadCount: 0,
                hasSentPaidMessage: true,
              }
            : conv,
        ),
      );
      return { ok: true as const };
    },
    [balance, spendCoins],
  );

  const markThreadRead = useCallback((chatId: string) => {
    setConversations(current =>
      current.map(conv =>
        conv.id === chatId && conv.unreadCount > 0
          ? { ...conv, unreadCount: 0 }
          : conv,
      ),
    );
  }, []);

  const toggleMuteThread = useCallback((chatId: string) => {
    setConversations(current =>
      current.map(conv =>
        conv.id === chatId ? { ...conv, muted: !conv.muted } : conv,
      ),
    );
  }, []);

  const clearThreadMessages = useCallback((chatId: string) => {
    setMessagesByChat(current => ({ ...current, [chatId]: [] }));
    setConversations(current =>
      current.map(conv =>
        conv.id === chatId
          ? { ...conv, lastMessageText: 'No messages yet', unreadCount: 0 }
          : conv,
      ),
    );
  }, []);

  const blockCreator = useCallback((chatId: string) => {
    setConversations(current =>
      current.map(conv =>
        conv.id === chatId ? { ...conv, blocked: true, unreadCount: 0 } : conv,
      ),
    );
  }, []);

  const ensureConversationForCreator = useCallback(
    (creatorId: string): ChatConversation => {
      const chatId = `chat-${creatorId}`;
      const existing = conversations.find(c => c.id === chatId);
      if (existing) return existing;
      const creator =
        MOCK_CREATORS.find(item => item.id === creatorId) ?? MOCK_CREATORS[0];
      const created: ChatConversation = {
        id: chatId,
        creatorId: creator.id,
        peerName: creator.fullName,
        peerAvatarUri: creator.photos[0],
        peerVerified: creator.isVerified,
        peerStatus: creator.status,
        lastMessageText: 'Say hello',
        lastMessageTime: 'Now',
        unreadCount: 0,
        muted: false,
        blocked: false,
        hasSentPaidMessage: false,
      };
      setConversations(current => [created, ...current]);
      return created;
    },
    [conversations],
  );

  const value = useMemo<ChatContextValue>(
    () => ({
      conversations: conversations.filter(c => !c.blocked),
      messagesByChat,
      sendTextMessage,
      retryFailedMessage,
      sendPhotoMessage,
      markThreadRead,
      toggleMuteThread,
      clearThreadMessages,
      blockCreator,
      ensureConversationForCreator,
    }),
    [
      conversations,
      messagesByChat,
      sendTextMessage,
      retryFailedMessage,
      sendPhotoMessage,
      markThreadRead,
      toggleMuteThread,
      clearThreadMessages,
      blockCreator,
      ensureConversationForCreator,
    ],
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChatContext() {
  const ctx = useContext(ChatContext);
  if (!ctx) {
    throw new Error('useChatContext requires ChatProvider');
  }
  return ctx;
}
