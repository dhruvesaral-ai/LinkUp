import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { IconCircleButton } from '../components/IconCircleButton';
import { ScreenSafeArea } from '../components/ScreenSafeArea';
import { VerifiedBadge } from '../components/VerifiedBadge';
import { useChatContext } from '../context/ChatContext';
import type { RootStackParamList } from '../navigation/types';
import { colors, radii, space, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'ChatSearch'>;

export function ChatSearchScreen({ navigation }: Props) {
  const { conversations, markThreadRead } = useChatContext();
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);

  const results = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return conversations;
    return conversations.filter(
      item =>
        item.peerName.toLowerCase().includes(trimmed) ||
        item.lastMessageText.toLowerCase().includes(trimmed),
    );
  }, [conversations, query]);

  return (
    <ScreenSafeArea style={styles.screen}>
      <View style={styles.header}>
        <IconCircleButton
          icon="arrow-left"
          accessibilityLabel="Back to Messages"
          onPress={() => navigation.goBack()}
        />

        <View style={[styles.searchBox, focused && styles.searchBoxFocused]}>
          <Feather
            name="search"
            size={20}
            color={colors.onSurfaceVariant}
          />
          <TextInput
            value={query}
            onChangeText={setQuery}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder="Search conversations..."
            placeholderTextColor={colors.muted}
            autoFocus
            returnKeyType="search"
            style={styles.input}
          />
          {query.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              onPress={() => setQuery('')}
              style={styles.clearBtn}>
              <Feather name="x" size={18} color={colors.onSurfaceVariant} />
            </Pressable>
          ) : null}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <Text style={[typography.labelSm, styles.countLabel]}>
          {results.length}{' '}
          {results.length === 1 ? 'conversation found' : 'conversations found'}
        </Text>

        {results.length > 0 ? (
          <View style={styles.list}>
            {results.map(item => (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityLabel={`Open chat with ${item.peerName}`}
                onPress={() => {
                  markThreadRead(item.id);
                  navigation.replace('ChatThread', {
                    chatId: item.id,
                    peerId: item.creatorId,
                    peerName: item.peerName,
                    peerAvatarUri: item.peerAvatarUri,
                    peerVerified: item.peerVerified,
                    peerStatus: item.peerStatus,
                    creatorId: item.creatorId,
                    peerIsCreator: true,
                  });
                }}
                style={({ pressed }) => [
                  styles.rowCard,
                  pressed && styles.rowCardPressed,
                ]}>
                <Image
                  source={{ uri: item.peerAvatarUri }}
                  style={styles.avatar}
                  resizeMode="cover"
                />
                <View style={styles.rowBody}>
                  <View style={styles.rowTop}>
                    <View style={styles.nameGroup}>
                      <Text
                        numberOfLines={1}
                        style={[typography.labelLg, styles.name]}>
                        {item.peerName}
                      </Text>
                      {item.peerVerified ? <VerifiedBadge size={16} /> : null}
                    </View>
                    <Text style={[typography.bodySm, styles.time]}>
                      {item.lastMessageTime}
                    </Text>
                  </View>
                  <Text
                    numberOfLines={1}
                    style={[typography.bodyMd, styles.preview]}>
                    {item.lastMessageText}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <View style={styles.emptyCircle}>
              <MaterialIcons
                name="search-off"
                size={26}
                color={colors.onSurfaceSecondary}
              />
            </View>
            <Text style={[typography.titleMd, styles.emptyTitle]}>
              No conversations found
            </Text>
            <Text style={[typography.bodyMd, styles.emptyBody]}>
              Try searching by a creator&apos;s name or a keyword from your
              chat.
            </Text>
          </View>
        )}
      </ScrollView>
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
    gap: 10,
    paddingHorizontal: space.pageMargin,
    paddingVertical: 12,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  searchBox: {
    flex: 1,
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  searchBoxFocused: {
    borderColor: colors.primaryDark,
  },
  input: {
    flex: 1,
    paddingVertical: 8,
    color: colors.onSurface,
    ...typography.bodyMd,
  },
  clearBtn: {
    width: 28,
    height: 28,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: space.pageMargin,
    paddingVertical: space.md,
    gap: 12,
    flexGrow: 1,
  },
  countLabel: {
    color: colors.onSurfaceVariant,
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
  avatar: {
    width: 48,
    height: 48,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceSecondary,
  },
  rowBody: {
    flex: 1,
    minWidth: 0,
    gap: 2,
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
  name: {
    color: colors.onSurface,
    flexShrink: 1,
  },
  time: {
    color: colors.onSurfaceVariant,
    fontVariant: ['tabular-nums'],
  },
  preview: {
    color: colors.onSurfaceVariant,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
    gap: 12,
  },
  emptyCircle: {
    width: 56,
    height: 56,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    color: colors.onSurface,
    textAlign: 'center',
  },
  emptyBody: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    maxWidth: 280,
  },
});
