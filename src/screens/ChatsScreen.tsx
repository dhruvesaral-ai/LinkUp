import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, {useCallback, useRef, useState} from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { AvatarBubble } from '../components/AvatarBubble';
import { ScreenSafeArea } from '../components/ScreenSafeArea';
import { StickerCard } from '../components/StickerCard';
import { chatService } from '../services/chat.service';
import { RootStackParamList } from '../navigation/types';
import { colors, space, type } from '../theme/tokens';

type Nav = NativeStackNavigationProp<RootStackParamList>;

function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function ChatsScreen() {
  const navigation = useNavigation<Nav>();
  const [rows, setRows] = useState<Awaited<ReturnType<typeof chatService.listConversations>>['conversations']>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const generation = useRef(0);
  const load = useCallback(async (before?: string) => {
    const current = ++generation.current;
    setLoading(true);
    try {
      const result = await chatService.listConversations(before);
      if (generation.current !== current) return;
      setRows(previous => before
        ? [...previous, ...result.conversations.filter(item => !previous.some(row => row.id === item.id))]
        : result.conversations);
      setCursor(result.nextCursor);
      setError(undefined);
    } catch (cause) {
      if (generation.current === current) setError(cause instanceof Error ? cause.message : 'Could not load chats.');
    } finally {
      if (generation.current === current) setLoading(false);
    }
  }, []);
  useFocusEffect(useCallback(() => {
    void load();
    const close = chatService.openSocket(() => { void load(); }, () => { void load(); });
    return () => { generation.current++; close(); };
  }, [load]));

  return (
    <ScreenSafeArea style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>Chats</Text>
        {error ? <Text accessibilityRole="alert" style={styles.sub}>{error}</Text> : null}
      </View>

        <FlatList
          style={styles.listFlex}
          data={rows}
          refreshing={loading}
          onRefresh={() => { void load(); }}
          onEndReached={() => { if (cursor && !loading) void load(cursor); }}
          ListEmptyComponent={!loading && !error ? <StickerCard style={styles.empty}>
            <Text style={styles.emptyTitle}>No chats yet</Text>
            <Text style={styles.emptyBody}>Open a thread from Discover.</Text>
          </StickerCard> : undefined}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              onPress={() =>
                navigation.navigate('ChatThread', {
                  chatId: item.id,
                  peerId: item.peer.id,
                  peerName: item.peer.displayName ?? 'Vibelo user',
                  creatorId: item.kind === 'CREATOR' ? item.secondUserId : undefined,
                  peerIsCreator: item.kind === 'CREATOR' && item.peer.id === item.secondUserId,
                })
              }
              style={({ pressed }) => [pressed && styles.pressedRow]}>
              <StickerCard>
                <View style={styles.row}>
                  <AvatarBubble
                    name={item.peer.displayName ?? '?'}
                    imageUri={item.peer.avatarUrl ?? undefined}
                  />
                  <View style={styles.meta}>
                    <Text style={styles.name}>
                      {item.peer.displayName ?? 'Vibelo user'}
                    </Text>
                    <Text style={styles.preview} numberOfLines={1}>
                      {item.lastMessage?.text ?? 'No messages yet'}
                    </Text>
                  </View>
                  <View style={styles.trailing}>
                    <Text style={styles.time}>{formatTime(item.updatedAt)}</Text>
                  </View>
                </View>
              </StickerCard>
            </Pressable>
          )}
        />
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.paper,
  },
  listFlex: {
    flex: 1,
  },
  header: {
    padding: space.lg,
    gap: space.xs,
  },
  title: {
    fontFamily: type.display,
    fontSize: 28,
    color: colors.ink,
  },
  sub: {
    fontFamily: type.body,
    fontSize: 15,
    color: colors.muted,
  },
  list: {
    paddingHorizontal: space.lg,
    gap: space.md,
    paddingBottom: space.xl,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  meta: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    fontFamily: type.body,
    fontSize: 17,
    fontWeight: '700',
    color: colors.ink,
  },
  preview: {
    fontFamily: type.body,
    fontSize: 14,
    color: colors.muted,
    marginTop: 2,
  },
  trailing: {
    alignItems: 'flex-end',
    gap: space.xs,
  },
  time: {
    fontFamily: type.body,
    fontSize: 12,
    color: colors.muted,
  },
  badge: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    minWidth: 24,
    paddingHorizontal: 6,
    paddingVertical: 2,
    alignItems: 'center',
  },
  badgeText: {
    fontFamily: type.body,
    fontSize: 12,
    fontWeight: '700',
    color: colors.accentInk,
  },
  empty: {
    margin: space.lg,
  },
  emptyTitle: {
    fontFamily: type.display,
    fontSize: 20,
    color: colors.ink,
    marginBottom: space.xs,
  },
  emptyBody: {
    fontFamily: type.body,
    fontSize: 15,
    color: colors.ink2,
  },
  pressedRow: {
    opacity: 0.92,
  },
});
