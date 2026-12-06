import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ApiError } from '../services/api-method';
import { chatService, type Message } from '../services/chat.service';
import { pricingService, type Price } from '../services/pricing.service';
import { voiceCallService } from '../services/voice-call.service';
import { ChatMessageBubble } from '../components/ChatMessageBubble';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenSafeArea } from '../components/ScreenSafeArea';
import { useProfileContext } from '../context/ProfileContext';
import type { RootStackParamList } from '../navigation/types';
import { colors, radii, space, type } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'ChatThread'>;

function messageId() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, character => {
    const nibble = Math.floor(Math.random() * 16);
    return (character === 'x' ? nibble : (nibble & 3) | 8).toString(16);
  });
}

const priceLabel = (price: Price) => `₹${price.amountPaise / 100}`;

export function ChatThreadScreen(props: Props) {
  return <ChatThread key={props.route.params.chatId} {...props} />;
}

function ChatThread({ navigation, route }: Props) {
  const { chatId, peerId, peerName, creatorId, peerIsCreator } = route.params;
  const { account } = useProfileContext();
  const [messages, setMessages] = useState<Message[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [access, setAccess] = useState<Awaited<ReturnType<typeof chatService.getConversation>>>();
  const [prices, setPrices] = useState<Price[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [calling, setCalling] = useState(false);
  const [error, setError] = useState<string>();
  const pending = useRef<{ id: string; text: string } | null>(null);
  const paging = useRef(false);
  const bottomSequence = useRef(0);
  const latestCommitted = useRef<{ id: string; sequence: number } | null>(null);

  const merge = useCallback((next: Message[]) => {
    setMessages(current => {
      const unique = new Map(
        [...current, ...next].map(message => [message.id, message]),
      );
      return [...unique.values()].sort((a, b) => b.sequence - a.sequence);
    });
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        let last = latestCommitted.current;
        if (!last) {
          const first = await chatService.listMessages(chatId);
          if (!active) return;
          merge(first.messages);
          setCursor(first.nextCursor);
          latestCommitted.current = first.messages[0] ?? null;
        } else {
          let next: string | null = last.id;
          while (next && active) {
            const page = await chatService.listMessages(chatId, {
              direction: 'after',
              id: next,
            });
            if (!active) return;
            merge(page.messages);
            last = page.messages.at(-1) ?? last;
            next = page.nextCursor;
          }
          latestCommitted.current = last;
        }
        const state = await chatService.getConversation(chatId);
        if (active) {
          setAccess(state);
          setError(undefined);
        }
      } catch (cause) {
        if (active)
          setError(
            cause instanceof Error
              ? cause.message
              : 'Could not load this conversation.',
          );
      }
    };
    void load();
    void pricingService.getOffers(creatorId).then(
      result => {
        if (active) setPrices(result.offers);
      },
      () => {},
    );
    const close = chatService.openSocket(
      message => {
        if (message.conversationId === chatId) merge([message]);
      },
      () => {
        void load();
      },
    );
    const refreshAccess = setInterval(() => {
      void chatService.getConversation(chatId).then(
        state => {
          if (active) setAccess(state);
        },
        () => {},
      );
    }, 15_000);
    return () => {
      active = false;
      close();
      clearInterval(refreshAccess);
    };
  }, [chatId, creatorId, merge]);

  const loadOlder = async () => {
    if (
      !cursor ||
      paging.current ||
      messages.at(-1)?.sequence === bottomSequence.current
    )
      return;
    paging.current = true;
    try {
      const result = await chatService.listMessages(chatId, {
        direction: 'before',
        id: cursor,
      });
      merge(result.messages);
      setCursor(result.nextCursor);
      bottomSequence.current = messages.at(-1)?.sequence ?? 0;
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Could not load earlier messages.',
      );
    } finally {
      paging.current = false;
    }
  };

  const send = async () => {
    const text = draft.trim();
    if (!text || busy) return;
    const attempt =
      pending.current?.text === text
        ? pending.current
        : { id: messageId(), text };
    pending.current = attempt;
    setBusy(true);
    setError(undefined);
    try {
      const { message } = await chatService.sendMessage(chatId, attempt.id, text);
      merge([message]);
      pending.current = null;
      setDraft('');
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 402) {
        setAccess(current =>
          current
            ? { ...current, canSend: false, passExpiresAt: null }
            : current,
        );
      }
      setError(
        cause instanceof Error ? cause.message : 'Could not send your message.',
      );
    } finally {
      setBusy(false);
    }
  };

  const price = prices.find(item => item.product === 'CHAT');
  const voice = prices.find(item => item.product === 'VOICE');
  const showPricing = async () => {
    try {
      const { offers } = await pricingService.getOffers(creatorId);
      setPrices(offers);
      const units = {
        CHAT: '/ hour',
        VOICE: '/ minute',
        VIDEO: '/ minute',
        PHOTO_PACK: '',
      };
      const labels = {
        CHAT: 'Chat',
        VOICE: 'Voice',
        VIDEO: 'Video',
        PHOTO_PACK: 'Photos',
      };
      Alert.alert(
        'Pricing',
        offers
          .map(
            item =>
              `${labels[item.product]}${
                item.product === 'PHOTO_PACK' ? ` × ${item.quantity}` : ''
              }  ${priceLabel(item)} ${units[item.product]}`,
          )
          .join('\n') || 'No offers available.',
      );
    } catch (cause) {
      Alert.alert(
        'Pricing unavailable',
        cause instanceof Error ? cause.message : undefined,
      );
    }
  };
  const invite = async () => {
    setCalling(true);
    try {
      const { call } = await voiceCallService.invite(peerId);
      navigation.navigate('VoiceCall', { callId: call.id, peerName });
    } catch (cause) {
      Alert.alert(
        'Could not start call',
        cause instanceof Error ? cause.message : undefined,
      );
    } finally {
      setCalling(false);
    }
  };

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}
    >
      <KeyboardAvoidingView
        style={styles.screen}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.bar}>
          <PrimaryButton
            variant="ghost"
            label="Back"
            onPress={navigation.goBack}
          />
          <Text style={styles.title} numberOfLines={1}>
            {peerName}
          </Text>
        </View>
        <View style={styles.bar}>
          <PrimaryButton
            variant="ghost"
            label="Prices"
            onPress={() => {
              void showPricing();
            }}
          />
          {peerIsCreator ? (
            <PrimaryButton
              variant="ghost"
              loading={calling}
              label={voice ? `Voice · ${priceLabel(voice)}/min` : 'Voice'}
              onPress={() => {
                void invite();
              }}
            />
          ) : null}
        </View>
        {access?.conversation.kind === 'CREATOR' ? (
          <Text style={styles.notice}>
            {access.canSend && access.passExpiresAt
              ? `Chat pass ends at ${new Date(
                  access.passExpiresAt,
                ).toLocaleTimeString()}`
              : `Chat pass required${
                  price ? ` · ${priceLabel(price)}/hour` : ''
                }. In-app checkout is not available yet.`}
          </Text>
        ) : null}
        {error ? (
          <Text accessibilityRole="alert" style={styles.notice}>
            {error}
          </Text>
        ) : null}
        <FlatList
          data={messages}
          inverted
          keyExtractor={item => item.id}
          contentContainerStyle={styles.messages}
          onEndReached={() => {
            void loadOlder();
          }}
          renderItem={({ item }) => (
            <ChatMessageBubble
              message={{
                id: item.id,
                fromMe: item.senderId === account?.id,
                kind: 'text',
                body: item.text,
                sentAt: item.createdAt,
              }}
            />
          )}
        />
        <View style={styles.bar}>
          <TextInput
            accessibilityLabel="Message"
            placeholder="Type a message"
            placeholderTextColor={colors.muted}
            value={draft}
            onChangeText={setDraft}
            maxLength={4000}
            editable={!busy && access?.canSend === true}
            style={styles.input}
          />
          <PrimaryButton
            label="Send"
            loading={busy}
            disabled={!draft.trim() || access?.canSend !== true}
            onPress={() => {
              void send();
            }}
          />
        </View>
      </KeyboardAvoidingView>
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    padding: space.sm,
  },
  title: { flex: 1, fontFamily: type.display, color: colors.ink, fontSize: 22 },
  input: {
    flex: 1,
    minHeight: 48,
    borderWidth: 2,
    borderColor: colors.rule,
    color: colors.ink,
    borderRadius: radii.pill,
    paddingHorizontal: space.md,
    backgroundColor: colors.paper3,
  },
  notice: {
    color: colors.ink,
    paddingHorizontal: space.md,
    paddingVertical: space.xs,
  },
  messages: { padding: space.md, gap: space.sm },
});
