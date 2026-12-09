import { useNavigation, type CompositeNavigationProp } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { CoinBalancePill } from '../components/CoinBalancePill';
import { ScreenSafeArea } from '../components/ScreenSafeArea';
import { VerifiedBadge } from '../components/VerifiedBadge';
import { useChatContext, type ChatConversation } from '../context/ChatContext';
import { useWallet } from '../context/WalletContext';
import type { MainTabParamList, RootStackParamList } from '../navigation/types';
import { colors, radii, space, typography } from '../theme/tokens';

type Nav = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Chats'>,
  NativeStackNavigationProp<RootStackParamList>
>;

const emptyChatsIllustration = require('../../assets/illustrations/empty-chats-illustration.png');

export function ChatsScreen() {
  const navigation = useNavigation<Nav>();
  const { balance } = useWallet();
  const { conversations, markThreadRead } = useChatContext();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const unreadThreadsCount = useMemo(
    () => conversations.filter(item => item.unreadCount > 0).length,
    [conversations],
  );

  const visibleConversations = useMemo(
    () =>
      filter === 'unread'
        ? conversations.filter(item => item.unreadCount > 0)
        : conversations,
    [conversations, filter],
  );

  const openThread = (item: ChatConversation) => {
    markThreadRead(item.id);
    navigation.navigate('ChatThread', {
      chatId: item.id,
      peerId: item.creatorId,
      peerName: item.peerName,
      peerAvatarUri: item.peerAvatarUri,
      peerVerified: item.peerVerified,
      peerStatus: item.peerStatus,
      creatorId: item.creatorId,
      peerIsCreator: true,
    });
  };

  return (
    <ScreenSafeArea style={styles.screen}>
      <View style={styles.header}>
        <Text style={[typography.headlineLg, styles.title]}>Messages</Text>
        <CoinBalancePill
          balance={balance}
          onPress={() => navigation.navigate('MyWallet')}
        />
      </View>

      {conversations.length === 0 ? (
        <View style={styles.emptyWrap}>
          <View style={styles.emptyIllustrationWrap}>
            <Image
              source={emptyChatsIllustration}
              style={styles.emptyIllustration}
              resizeMode="contain"
            />
          </View>
          <View style={styles.emptyCopy}>
            <Text style={[typography.headlineMd, styles.emptyHeadline]}>
              Every connection starts with hello.
            </Text>
            <Text style={[typography.bodyMd, styles.emptySupporting]}>
              Discover someone you&apos;d love to talk to.
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Explore people"
            onPress={() => navigation.navigate('Discover')}
            style={({ pressed }) => [
              styles.exploreBtn,
              pressed && styles.exploreBtnPressed,
            ]}>
            <Text style={[typography.labelLg, styles.exploreBtnText]}>
              Explore people
            </Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Search conversations"
            onPress={() => navigation.navigate('ChatSearch')}
            style={({ pressed }) => [
              styles.searchTrigger,
              pressed && styles.searchTriggerPressed,
            ]}>
            <Feather
              name="search"
              size={20}
              color={colors.onSurfaceVariant}
            />
            <Text style={[typography.bodyMd, styles.searchPlaceholder]}>
              Search conversations...
            </Text>
          </Pressable>

          <View style={styles.filterRow} accessibilityRole="tablist">
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: filter === 'all' }}
              onPress={() => setFilter('all')}
              style={[
                styles.filterChip,
                filter === 'all' ? styles.filterActive : styles.filterIdle,
              ]}>
              <Text
                style={[
                  typography.labelMd,
                  filter === 'all'
                    ? styles.filterTextActive
                    : styles.filterTextIdle,
                ]}>
                All
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: filter === 'unread' }}
              onPress={() => setFilter('unread')}
              style={[
                styles.filterChip,
                filter === 'unread' ? styles.filterActive : styles.filterIdle,
              ]}>
              <Text
                style={[
                  typography.labelMd,
                  filter === 'unread'
                    ? styles.filterTextActive
                    : styles.filterTextIdle,
                ]}>
                Unread
              </Text>
              {unreadThreadsCount > 0 ? (
                <View style={styles.unreadFilterBadge}>
                  <Text style={[typography.labelSm, styles.unreadFilterText]}>
                    {unreadThreadsCount}
                  </Text>
                </View>
              ) : null}
            </Pressable>
          </View>

          <View style={styles.list}>
            {visibleConversations.map(item => (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityLabel={`Chat with ${item.peerName}`}
                onPress={() => openThread(item)}
                style={({ pressed }) => [
                  styles.rowCard,
                  pressed && styles.rowCardPressed,
                ]}>
                <View style={styles.avatarWrap}>
                  <Image
                    source={{ uri: item.peerAvatarUri }}
                    style={styles.avatar}
                    resizeMode="cover"
                  />
                  {item.peerStatus === 'online' ? (
                    <View style={styles.onlineDot} />
                  ) : null}
                </View>

                <View style={styles.rowBody}>
                  <View style={styles.rowTop}>
                    <View style={styles.nameGroup}>
                      <Text
                        numberOfLines={1}
                        style={[typography.labelLg, styles.peerName]}>
                        {item.peerName}
                      </Text>
                      {item.peerVerified ? <VerifiedBadge size={16} /> : null}
                      {item.muted ? (
                        <Feather
                          name="volume-x"
                          size={14}
                          color={colors.muted}
                        />
                      ) : null}
                    </View>
                    <Text style={[typography.bodySm, styles.timeText]}>
                      {item.lastMessageTime}
                    </Text>
                  </View>

                  <View style={styles.rowBottom}>
                    <Text
                      numberOfLines={1}
                      style={[
                        typography.bodyMd,
                        item.unreadCount > 0
                          ? styles.previewUnread
                          : styles.previewRead,
                      ]}>
                      {item.lastMessageText}
                    </Text>
                    {item.unreadCount > 0 ? (
                      <View style={styles.unreadBadge}>
                        <Text style={[typography.labelSm, styles.unreadText]}>
                          {item.unreadCount}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                </View>
              </Pressable>
            ))}

            {visibleConversations.length === 0 ? (
              <View style={styles.noUnreadCard}>
                <Text style={[typography.titleMd, styles.peerName]}>
                  All caught up
                </Text>
                <Text style={[typography.bodyMd, styles.previewRead]}>
                  You have no unread messages right now.
                </Text>
              </View>
            ) : null}
          </View>
        </ScrollView>
      )}
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surface,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    paddingHorizontal: space.pageMargin,
    paddingVertical: 12,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    color: colors.onSurface,
  },
  content: {
    paddingHorizontal: space.pageMargin,
    paddingTop: space.md,
    paddingBottom: space.xl,
    gap: space.md,
  },
  searchTrigger: {
    minHeight: 48,
    paddingHorizontal: space.md,
    paddingVertical: 10,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchTriggerPressed: {
    backgroundColor: colors.surfaceSecondary,
  },
  searchPlaceholder: {
    color: colors.onSurfaceVariant,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  filterChip: {
    minHeight: 40,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radii.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  filterActive: {
    backgroundColor: colors.primary,
  },
  filterIdle: {
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterTextActive: {
    color: colors.onPrimary,
  },
  filterTextIdle: {
    color: colors.onSurfaceVariant,
  },
  unreadFilterBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
  },
  unreadFilterText: {
    color: colors.onPrimaryLight,
    fontVariant: ['tabular-nums'],
  },
  list: {
    gap: space.sm,
  },
  rowCard: {
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowCardPressed: {
    backgroundColor: colors.primaryLight,
  },
  avatarWrap: {
    position: 'relative',
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceSecondary,
  },
  onlineDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.success,
    borderWidth: 2,
    borderColor: colors.surfaceCard,
  },
  rowBody: {
    flex: 1,
    minWidth: 0,
    gap: space.xs,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  nameGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    minWidth: 0,
  },
  peerName: {
    color: colors.onSurface,
    flexShrink: 1,
  },
  timeText: {
    color: colors.onSurfaceVariant,
    fontVariant: ['tabular-nums'],
  },
  rowBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  previewUnread: {
    flex: 1,
    color: colors.onSurface,
  },
  previewRead: {
    flex: 1,
    color: colors.onSurfaceVariant,
  },
  unreadBadge: {
    width: 20,
    height: 20,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadText: {
    color: colors.onPrimary,
    fontVariant: ['tabular-nums'],
  },
  noUnreadCard: {
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.lg,
    gap: space.xs,
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.pageMargin,
    paddingVertical: space.xl,
    gap: space.lg,
  },
  emptyIllustrationWrap: {
    width: 176,
    height: 176,
    borderRadius: radii.xl,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyIllustration: {
    width: '100%',
    height: '100%',
  },
  emptyCopy: {
    alignItems: 'center',
    gap: space.sm,
    maxWidth: 300,
  },
  emptyHeadline: {
    color: colors.onSurface,
    textAlign: 'center',
  },
  emptySupporting: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  exploreBtn: {
    minHeight: 52,
    paddingHorizontal: space.xl,
    paddingVertical: 12,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exploreBtnPressed: {
    backgroundColor: colors.primaryDark,
  },
  exploreBtnText: {
    color: colors.onPrimary,
  },
});
