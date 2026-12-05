import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { PrimaryButton } from '../components/PrimaryButton';
import { THREADS } from '../data/mock';
import { RootStackParamList } from '../navigation/types';
import { colors, radii, space, type } from '../theme/tokens';
import { ChatMessage } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'ChatThread'>;

export function ChatThreadScreen({ navigation, route }: Props) {
  const { chatId, peerName } = route.params;
  const seed = THREADS[chatId] ?? [];
  const [messages, setMessages] = useState<ChatMessage[]>(seed);
  const [draft, setDraft] = useState('');

  const send = () => {
    const body = draft.trim();
    if (!body) {
      return;
    }
    setMessages(prev => [
      ...prev,
      {
        id: `local-${Date.now()}`,
        body,
        fromMe: true,
        sentAt: new Date().toISOString(),
      },
    ]);
    setDraft('');
  };

  return (
    <View style={styles.screen}>
      <View style={styles.toolbar}>
        <PrimaryButton
          label="Back"
          variant="ghost"
          onPress={() => navigation.goBack()}
          style={styles.back}
        />
        <Text style={styles.peer}>{peerName}</Text>
        <View style={styles.callRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Start voice call"
            onPress={() =>
              navigation.navigate('VoiceCall', {
                peerId: chatId,
                peerName,
              })
            }
            style={({ pressed }) => [
              styles.iconHit,
              pressed && styles.pressedHit,
            ]}>
            <Feather name="phone" size={20} color={colors.ink} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Start video call"
            onPress={() =>
              navigation.navigate('VideoCall', {
                peerId: chatId,
                peerName,
              })
            }
            style={({ pressed }) => [
              styles.iconHit,
              pressed && styles.pressedHit,
            ]}>
            <Feather name="video" size={20} color={colors.ink} />
          </Pressable>
        </View>
      </View>

      <FlatList
        data={messages}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.thread}
        renderItem={({ item }) => (
          <View
            style={[
              styles.bubble,
              item.fromMe ? styles.mine : styles.theirs,
            ]}>
            <Text
              style={[
                styles.body,
                item.fromMe ? styles.bodyMine : styles.bodyTheirs,
              ]}>
              {item.body}
            </Text>
          </View>
        )}
      />

      <View style={styles.composer}>
        <TextInput
          accessibilityLabel="Message"
          placeholder="type a message"
          placeholderTextColor={colors.muted}
          style={styles.input}
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={send}
          returnKeyType="send"
        />
        <PrimaryButton label="Send" onPress={send} style={styles.send} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.paper2,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: space.md,
    gap: space.sm,
    backgroundColor: colors.paper,
    borderBottomWidth: 2,
    borderColor: colors.rule,
  },
  back: {
    minHeight: 40,
    paddingHorizontal: space.md,
  },
  peer: {
    flex: 1,
    fontFamily: type.body,
    fontSize: 18,
    fontWeight: '700',
    color: colors.ink,
  },
  callRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  iconHit: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    borderWidth: 2,
    borderColor: colors.ink,
    backgroundColor: colors.paper3,
  },
  pressedHit: {
    opacity: 0.85,
  },
  thread: {
    padding: space.lg,
    gap: space.sm,
  },
  bubble: {
    maxWidth: '82%',
    padding: space.md,
    borderRadius: radii.card,
    borderWidth: 4,
    borderColor: colors.white,
  },
  mine: {
    alignSelf: 'flex-end',
    backgroundColor: colors.accent,
  },
  theirs: {
    alignSelf: 'flex-start',
    backgroundColor: colors.paper3,
  },
  body: {
    fontFamily: type.body,
    fontSize: 16,
    lineHeight: 22,
  },
  bodyMine: {
    color: colors.accentInk,
  },
  bodyTheirs: {
    color: colors.ink,
  },
  composer: {
    flexDirection: 'row',
    gap: space.sm,
    padding: space.md,
    backgroundColor: colors.paper,
    borderTopWidth: 2,
    borderColor: colors.rule,
  },
  input: {
    flex: 1,
    fontFamily: type.body,
    fontSize: 16,
    color: colors.ink,
    backgroundColor: colors.paper3,
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: radii.card,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    minHeight: 48,
  },
  send: {
    minWidth: 88,
  },
});