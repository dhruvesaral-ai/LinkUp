import {
  useNavigation,
  type CompositeNavigationProp,
} from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CoinBalancePill } from '../components/CoinBalancePill';
import { ConversationList } from '../components/ConversationList';
import { IconCircleButton } from '../components/IconCircleButton';
import { ScreenSafeArea } from '../components/ScreenSafeArea';
import { useWallet } from '../context/WalletContext';
import type { MainTabParamList, RootStackParamList } from '../navigation/types';
import { colors, space, typography } from '../theme/tokens';

type Nav = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Chats'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export function ChatsScreen() {
  const navigation = useNavigation<Nav>();
  const { balance } = useWallet();
  return (
    <ScreenSafeArea style={styles.screen}>
      <View style={styles.header}>
        <Text style={[typography.headlineLg, styles.title]}>Messages</Text>
        <IconCircleButton
          icon="search"
          accessibilityLabel="Search conversations"
          onPress={() => navigation.navigate('ChatSearch')}
        />
        <CoinBalancePill
          balance={balance}
          onPress={() => navigation.navigate('MyWallet')}
        />
      </View>
      <ConversationList
        onDiscover={() => navigation.navigate('Discover')}
        onOpen={item =>
          navigation.navigate('ChatThread', {
            chatId: item.id,
            peerId: item.peer.id,
            peerName: item.peer.displayName || 'Vibelo user',
            peerAvatarUri: item.peer.avatarUrl ?? undefined,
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
});
