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
import { VerifiedBadge } from './VerifiedBadge';
import { ScreenSkeleton } from './system/ScreenSkeletons';

const emptyChatsIllustration = require('../../assets/illustrations/empty-chats-illustration.png');

type Props = {
  search?: string;
  onOpen: (item: ConversationPreview) => void;
  onDiscover?: () => void;
  showResultCount?: boolean;
};

export function ConversationList({
  search = '',
  onOpen,
  onDiscover,
  showResultCount = false,
}: Props) {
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
        ) : showResultCount && data ? (
          <Text style={[typography.labelSm, styles.muted]}>
            {data.conversations.length}
            {data.nextCursor ? '+' : ''}{' '}
            {data.conversations.length === 1 && !data.nextCursor
              ? 'conversation found'
              : 'conversations found'}
          </Text>
        ) : undefined
      }
      ListEmptyComponent={
        error ? undefined : (
          <View style={[styles.empty, styles.emptyArtwork]}>
            {onDiscover ? (
              <Image
                source={emptyChatsIllustration}
                style={styles.illustration}
                resizeMode="contain"
              />
            ) : (
              <View style={styles.emptyIcon}>
                <Feather
                  name="search"
                  size={28}
                  color={colors.onSurfaceVariant}
                />
              </View>
            )}
            <Text style={typography.titleLg}>
              {onDiscover
                ? 'Every connection starts with hello.'
                : 'No conversations found'}
            </Text>
            <Text style={[typography.bodyMd, styles.muted]}>
              {onDiscover
                ? 'Discover someone you’d love to talk to.'
                : 'Try a name or a keyword from your chat.'}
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
            <View>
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
              {item.peer.isOnline && <View style={styles.onlineDot} />}
            </View>
            <View style={styles.body}>
              <View style={styles.top}>
                <Text
                  numberOfLines={1}
                  style={[typography.labelLg, styles.name]}
                >
                  {name}
                </Text>
                {item.peer.isVerified && <VerifiedBadge size={16} />}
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
  emptyArtwork: { alignItems: 'center', paddingTop: space.xl },
  illustration: { width: '80%', height: 190 },
  emptyIcon: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSecondary,
  },
  onlineDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 13,
    height: 13,
    borderRadius: radii.pill,
    backgroundColor: colors.success,
    borderWidth: 2,
    borderColor: colors.surfaceCard,
  },
});
