import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { AvatarBubble } from '../components/AvatarBubble';
import { StickerCard } from '../components/StickerCard';
import { CHAT_PREVIEWS } from '../data/mock';
import { RootStackParamList } from '../navigation/types';
import { colors, space, type } from '../theme/tokens';

type Nav = NativeStackNavigationProp<RootStackParamList>;

function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function ChatsScreen() {
  const navigation = useNavigation<Nav>();

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>Chats</Text>
        <Text style={styles.sub}>Threads with people you waved at.</Text>
      </View>

      {CHAT_PREVIEWS.length === 0 ? (
        <StickerCard style={styles.empty}>
          <Text style={styles.emptyTitle}>No chats yet</Text>
          <Text style={styles.emptyBody}>
            Send a wave on Nearby to open a thread here.
          </Text>
        </StickerCard>
      ) : (
        <FlatList
          data={CHAT_PREVIEWS}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              onPress={() =>
                navigation.navigate('ChatThread', {
                  chatId: item.id,
                  peerName: item.peerName,
                })
              }
              style={({ pressed }) => [pressed && styles.pressedRow]}>
              <StickerCard>
                <View style={styles.row}>
                  <AvatarBubble name={item.peerName} />
                  <View style={styles.meta}>
                    <Text style={styles.name}>{item.peerName}</Text>
                    <Text style={styles.preview} numberOfLines={1}>
                      {item.lastMessage}
                    </Text>
                  </View>
                  <View style={styles.trailing}>
                    <Text style={styles.time}>{formatTime(item.updatedAt)}</Text>
                    {item.unread > 0 ? (
                      <View style={styles.badge}>
                        <Text style={styles.badgeText}>{item.unread}</Text>
                      </View>
                    ) : null}
                  </View>
                </View>
              </StickerCard>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.paper,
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