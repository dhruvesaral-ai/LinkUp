import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useRef, useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import {
  chatService,
  type ConversationPreview,
} from '../services/chat.service';
import { colors, radii, space, typography } from '../theme/tokens';
import { SoftButton } from './SoftButton';
import { ScreenSkeleton } from './system/ScreenSkeletons';

type Props = {
  search?: string;
  onOpen: (item: ConversationPreview) => void;
  onDiscover?: () => void;
};

export function ConversationList({ search = '', onOpen, onDiscover }: Props) {
  const query = search.trim();
  const [result, setResult] = useState<{
    query: string;
    conversations: ConversationPreview[];
    nextCursor: string | null;
  }>();
  const [failure, setFailure] = useState<{ query: string; message: string }>();
  const [revision, setRevision] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const requestGeneration = useRef(0);
  const data = result?.query === query ? result : undefined;
  const error = failure?.query === query ? failure.message : undefined;

  useFocusEffect(
    useCallback(() => {
      const generation = ++requestGeneration.current;
      setFailure(undefined);
      const timer = setTimeout(
        () => {
          chatService.listConversations(undefined, query).then(
            page => {
              if (requestGeneration.current === generation)
                setResult({ ...page, query });
            },
            failure => {
              if (requestGeneration.current === generation)
                setFailure({ query, message: failure.message });
            },
          );
        },
        query ? 250 : 0,
      );
      return () => {
        ++requestGeneration.current;
        clearTimeout(timer);
      };
    }, [query, revision]),
  );

  async function loadMore() {
    if (!data?.nextCursor || loadingMore) return;
    setLoadingMore(true);
    const generation = requestGeneration.current;
    try {
      const page = await chatService.listConversations(data.nextCursor, query);
      if (requestGeneration.current !== generation) return;
      setFailure(undefined);
      setResult({
        query,
        nextCursor: page.nextCursor,
        conversations: [
          ...new Map(
            [...data.conversations, ...page.conversations].map(item => [
              item.id,
              item,
            ]),
          ).values(),
        ],
      });
    } catch (failure) {
      if (requestGeneration.current === generation) {
        setFailure({
          query,
          message:
            failure instanceof Error
              ? failure.message
              : 'Could not load more conversations.',
        });
      }
    } finally {
      setLoadingMore(false);
    }
  }

  if (!data && !error) {
    return (
      <View
        style={styles.content}
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel="Loading conversations"
      >
        <ScreenSkeleton variant="chats_inbox" />
      </View>
    );
  }
  return (
    <FlatList
      data={data?.conversations ?? []}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      keyExtractor={item => item.id}
      ListHeaderComponent={
        error ? (
          <View style={styles.empty}>
            <Text accessibilityRole="alert" style={typography.bodyMd}>
              {error}
            </Text>
            <SoftButton
              label="Retry"
              onPress={() => setRevision(value => value + 1)}
            />
          </View>
        ) : undefined
      }
      ListEmptyComponent={
        error ? undefined : (
          <View style={styles.empty}>
            <Text style={typography.titleLg}>
              {query ? 'No matching conversations' : 'No conversations yet'}
            </Text>
            {onDiscover && !query && (
              <SoftButton
                label="Explore people"
                variant="primary"
                onPress={onDiscover}
              />
            )}
          </View>
        )
      }
      ListFooterComponent={
        data?.nextCursor ? (
          <SoftButton
            label="Load more"
            loading={loadingMore}
            onPress={() => void loadMore()}
          />
        ) : undefined
      }
      renderItem={({ item }) => {
        const name = item.peer.displayName || 'Vibelo user';
        return (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={'Chat with ' + name}
            onPress={() => onOpen(item)}
            style={styles.card}
          >
            {item.peer.avatarUrl ? (
              <Image
                source={{ uri: item.peer.avatarUrl }}
                style={styles.avatar}
              />
            ) : (
              <View style={[styles.avatar, styles.avatarFallback]}>
                <Feather
                  name="user"
                  size={22}
                  color={colors.onSurfaceVariant}
                />
              </View>
            )}
            <View style={styles.body}>
              <View style={styles.top}>
                <Text
                  numberOfLines={1}
                  style={[typography.labelLg, styles.name]}
                >
                  {name}
                </Text>
                {item.lastMessage && (
                  <Text style={[typography.labelSm, styles.muted]}>
                    {new Date(item.lastMessage.createdAt).toLocaleDateString()}
                  </Text>
                )}
              </View>
              <Text numberOfLines={1} style={[typography.bodySm, styles.muted]}>
                {item.lastMessage?.text ?? 'No messages yet'}
              </Text>
            </View>
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  content: { padding: space.pageMargin, gap: space.sm },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    padding: space.sm,
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSecondary,
  },
  avatarFallback: { alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, gap: space.xs },
  top: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  name: { flex: 1, color: colors.onSurface },
  muted: { color: colors.onSurfaceVariant },
  empty: { paddingVertical: space.md, gap: space.md },
});
