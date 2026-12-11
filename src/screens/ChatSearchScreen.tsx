import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { ConversationList } from '../components/ConversationList';
import { IconCircleButton } from '../components/IconCircleButton';
import { ScreenSafeArea } from '../components/ScreenSafeArea';
import type { RootStackParamList } from '../navigation/types';
import { colors, radii, space } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'ChatSearch'>;

export function ChatSearchScreen({ navigation }: Props) {
  const [query, setQuery] = useState('');
  return (
    <ScreenSafeArea style={styles.screen}>
      <View style={styles.header}>
        <IconCircleButton
          icon="arrow-left"
          accessibilityLabel="Back to messages"
          onPress={() => navigation.goBack()}
        />
        <View style={styles.search}>
          <Feather name="search" size={20} color={colors.onSurfaceVariant} />
          <TextInput
            autoFocus
            value={query}
            onChangeText={setQuery}
            placeholder="Search conversations"
            accessibilityLabel="Search conversations"
            returnKeyType="search"
            style={styles.input}
          />
          {query.length > 0 && (
            <IconCircleButton
              icon="x"
              size={32}
              bordered={false}
              accessibilityLabel="Clear search"
              onPress={() => setQuery('')}
            />
          )}
        </View>
      </View>
      <ConversationList
        search={query}
        showResultCount
        onOpen={item =>
          navigation.replace('ChatThread', {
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
  },
  search: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    paddingHorizontal: space.md,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSecondary,
  },
  input: {
    flex: 1,
    borderRadius: radii.pill,
    padding: space.sm,
    color: colors.onSurface,
    backgroundColor: colors.surfaceSecondary,
  },
});
