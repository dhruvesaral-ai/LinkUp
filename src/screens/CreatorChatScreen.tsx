import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useRef, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { IconCircleButton } from '../components/IconCircleButton';
import { ScreenSafeArea } from '../components/ScreenSafeArea';
import { SoftButton } from '../components/SoftButton';
import { ScreenSkeleton } from '../components/system/ScreenSkeletons';
import type { RootStackParamList } from '../navigation/types';
import {
  chatService,
  createClientMessageId,
  type Message,
} from '../services/chat.service';
import { colors, radii, space, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'CreatorChat'>;

export function CreatorChatScreen({ route, navigation }: Props) {
  const { creatorId, displayName } = route.params;
  const [conversation, setConversation] = useState<{
    id: string;
    canSend: boolean;
  }>();
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [revision, setRevision] = useState(0);
  const pending = useRef<{ id: string; text: string } | null>(null);

  useFocusEffect(
    useCallback(() => {
      let current = true;
      let timer: ReturnType<typeof setTimeout> | undefined;
      async function load(id?: string) {
        try {
          const chatId =
            id ??
            (await chatService.openChat(creatorId, 'CREATOR')).conversation.id;
          const [access, history] = await Promise.all([
            chatService.getConversation(chatId),
            chatService.listMessages(chatId),
          ]);
          if (!current) return;
          setConversation({ id: chatId, canSend: access.canSend });
          setMessages(previous => {
            const known = new Map(
              previous.map(message => [message.id, message]),
            );
            history.messages.forEach(message => known.set(message.id, message));
            return [...known.values()].sort((a, b) => b.sequence - a.sequence);
          });
          timer = setTimeout(() => void load(chatId), 5000);
        } catch (failure) {
          if (current)
            setError(
              failure instanceof Error
                ? failure.message
                : 'Could not load this chat.',
            );
        }
      }
      void load();
      return () => {
        current = false;
        clearTimeout(timer);
      };
    }, [creatorId, revision]),
  );

  async function send() {
    const text = draft.trim();
    if (!conversation?.canSend || !text || sending) return;
    setError('');
    setSending(true);
    if (pending.current?.text !== text)
      pending.current = { id: createClientMessageId(), text };
    try {
      const { message, access } = await chatService.sendMessage(
        conversation.id,
        pending.current.id,
        text,
      );
      pending.current = null;
      setDraft('');
      setMessages(previous => [
        message,
        ...previous.filter(item => item.id !== message.id),
      ]);
      setConversation({ id: conversation.id, canSend: access.canSend });
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : 'Could not send the message.',
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <ScreenSafeArea style={styles.screen}>
      <View style={styles.row}>
        <IconCircleButton
          icon="arrow-left"
          accessibilityLabel="Back"
          onPress={() => navigation.goBack()}
        />
        <Text style={typography.headlineMd}>{displayName}</Text>
      </View>
      {error && (
        <View style={styles.row}>
          <Text style={styles.grow}>{error}</Text>
          <SoftButton
            label="Refresh"
            onPress={() => {
              setError('');
              setRevision(value => value + 1);
            }}
          />
        </View>
      )}
      {!conversation && !error ? (
        <View style={styles.grow}>
          <ScreenSkeleton variant="private_chat" contentOnly />
        </View>
      ) : (
        <FlatList
          data={messages}
          inverted
          keyExtractor={message => message.id}
          renderItem={({ item }) => (
            <View
              style={[
                styles.message,
                item.senderId !== creatorId && styles.outgoing,
              ]}
            >
              <Text style={typography.bodyMd}>{item.text}</Text>
            </View>
          )}
        />
      )}
      {conversation && !conversation.canSend && (
        <Text style={typography.bodySm}>
          Sending is unavailable for this conversation.
        </Text>
      )}
      <View style={styles.row}>
        <TextInput
          style={styles.input}
          placeholder="Message"
          accessibilityLabel="Message"
          value={draft}
          onChangeText={setDraft}
          editable={!!conversation?.canSend && !sending}
          maxLength={2000}
          onSubmitEditing={() => void send()}
        />
        <SoftButton
          label="Send"
          loading={sending}
          disabled={sending || !conversation?.canSend || !draft.trim()}
          onPress={() => void send()}
        />
      </View>
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
    padding: space.pageMargin,
    gap: space.md,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  grow: { flex: 1 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: space.sm,
    color: colors.onSurface,
  },
  message: {
    alignSelf: 'flex-start',
    marginVertical: space.xs,
    maxWidth: '85%',
    padding: space.sm,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceSecondary,
  },
  outgoing: { alignSelf: 'flex-end', backgroundColor: colors.primaryLight },
});
