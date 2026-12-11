import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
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
        <TextInput
          autoFocus
          value={query}
          onChangeText={setQuery}
          placeholder="Search conversations"
          accessibilityLabel="Search conversations"
          returnKeyType="search"
          style={styles.input}
        />
      </View>
      <ConversationList
        search={query}
        onOpen={item =>
          navigation.replace('ChatThread', {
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
  },
  input: {
    flex: 1,
    borderRadius: radii.pill,
    padding: space.sm,
    color: colors.onSurface,
    backgroundColor: colors.surfaceSecondary,
  },
});
