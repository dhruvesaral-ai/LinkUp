import {
  useNavigation,
  type CompositeNavigationProp,
} from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { CoinBalancePill } from '../components/CoinBalancePill';
import { ConversationList } from '../components/ConversationList';
import { ScreenSafeArea } from '../components/ScreenSafeArea';
import { useWallet } from '../context/WalletContext';
import { useProfileContext } from '../context/ProfileContext';
import type { MainTabParamList, RootStackParamList } from '../navigation/types';
import { colors, radii, space, typography } from '../theme/tokens';

type Nav = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Chats'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export function ChatsScreen() {
  const navigation = useNavigation<Nav>();
  const { balance } = useWallet();
  const creator = useProfileContext().account?.creatorProfile?.isActive;
  return (
    <ScreenSafeArea style={styles.screen}>
      <View style={styles.header}>
        <Text style={[typography.headlineLg, styles.title]}>{creator ? 'Customer messages' : 'Messages'}</Text>
        {!creator && <CoinBalancePill
          balance={balance}
          onPress={() => navigation.navigate('MyWallet')}
        />}
      </View>
      <View style={styles.tools}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Search conversations"
          style={styles.search}
          onPress={() => navigation.navigate('ChatSearch')}
        >
          <Feather name="search" size={20} color={colors.onSurfaceVariant} />
          <Text style={[typography.bodyMd, styles.muted]}>
            Search conversations...
          </Text>
        </Pressable>
        <View style={styles.chips} accessibilityRole="tablist">
          <Text
            accessibilityRole="tab"
            accessibilityState={{ selected: true }}
            style={[typography.labelMd, styles.all]}
          >
            All
          </Text>
          <Text
            accessibilityRole="tab"
            accessibilityLabel="Unread filter, unavailable"
            accessibilityState={{ disabled: true }}
            style={[typography.labelMd, styles.unread]}
          >
            Unread
          </Text>
        </View>
      </View>
      <ConversationList
        onDiscover={creator ? undefined : () => navigation.navigate('Discover')}
        onOpen={item =>
          navigation.navigate('ChatThread', {
            chatId: item.id,
            peerId: item.peer.id,
            peerName: item.peer.displayName || 'Vibelo user',
            peerAvatarUri: item.peer.avatarUrl ?? undefined,
            peerVerified: item.peer.isVerified,
            peerStatus:
              item.peer.isOnline == null
                ? undefined
                : item.peer.isOnline
                ? 'online'
                : 'offline',
            peerIsCreator: item.peer.isCreator,
          })
        }
      />
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    padding: space.pageMargin,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: { flex: 1, color: colors.onSurface },
  tools: {
    paddingHorizontal: space.pageMargin,
    paddingTop: space.md,
    gap: space.md,
  },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    padding: space.md,
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceSecondary,
  },
  muted: { color: colors.onSurfaceVariant },
  chips: { flexDirection: 'row', gap: space.sm },
  all: {
    paddingHorizontal: space.md,
    paddingVertical: space.xs,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
    color: colors.onPrimaryLight,
  },
  unread: {
    paddingHorizontal: space.md,
    paddingVertical: space.xs,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSecondary,
    color: colors.muted,
  },
});
