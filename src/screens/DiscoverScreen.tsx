import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback, useRef, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeInDown,
  useReducedMotion,
} from 'react-native-reanimated';
import Feather from 'react-native-vector-icons/Feather';
import { accountService, type Person } from '../services/account.service';
import { ApiError } from '../services/api-method';
import { chatService, createClientMessageId } from '../services/chat.service';
import { AvatarBubble } from '../components/AvatarBubble';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenSafeArea } from '../components/ScreenSafeArea';
import { StickerCard } from '../components/StickerCard';
import { RootStackParamList } from '../navigation/types';
import { colors, space, type } from '../theme/tokens';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function DiscoverScreen() {
  const navigation = useNavigation<Nav>();
  const reduceMotion = useReducedMotion();
  const [people, setPeople] = useState<Person[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [opening, setOpening] = useState<{ personId: string; action: 'chat' | 'wave' }>();
  const openingChat = useRef(false);
  const pendingWaves = useRef(new Map<string, string>());

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const result = await accountService.people(true);
      setPeople(current => {
        const messagedIds = new Set(
          current.filter(person => person.hasMessaged).map(person => person.id),
        );
        return result.people.map(person => ({
          ...person,
          hasMessaged: person.hasMessaged || messagedIds.has(person.id),
        }));
      });
      setError(undefined);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load creators.');
    } finally {
      setLoading(false);
    }
  }, []);
  useFocusEffect(useCallback(() => { void refresh(); }, [refresh]));

  const openThread = async (person: Person, action: 'chat' | 'wave') => {
    if (openingChat.current || (action === 'wave' && person.hasMessaged)) {
      return;
    }

    openingChat.current = true;
    setOpening({ personId: person.id, action });
    try {
      const { conversation } = await chatService.openChat(person.id, 'CREATOR');
      if (action === 'wave') {
        const id = pendingWaves.current.get(person.id) ?? createClientMessageId();
        pendingWaves.current.set(person.id, id);
        try {
          await chatService.sendMessage(conversation.id, id, 'Hi 👋');
          pendingWaves.current.delete(person.id);
          setPeople(current => current.map(item =>
            item.id === person.id ? { ...item, hasMessaged: true } : item,
          ));
          Alert.alert('Wave sent');
          return;
        } catch (cause) {
          if (!(cause instanceof ApiError) || cause.status !== 402) {
            throw cause;
          }
          // Open the conversation so the sender can see the pass requirement.
        }
      }
      const isCreatorThread =
        conversation.kind === 'CREATOR' && person.id === conversation.secondUserId;
      navigation.navigate('ChatThread', {
        chatId: conversation.id,
        peerId: person.id,
        peerName: person.displayName ?? 'Vibelo user',
        creatorId: isCreatorThread ? conversation.secondUserId : undefined,
        peerIsCreator: isCreatorThread,
      });
    } catch (cause) {
      Alert.alert(
        action === 'wave' ? 'Could not send wave' : 'Could not open chat',
        cause instanceof Error ? cause.message : undefined,
      );
    } finally {
      openingChat.current = false;
      setOpening(undefined);
    }
  };

  const listHeader = (
    <View style={styles.headerBlock}>
      <View style={styles.hero}>
        <Text style={styles.title}>Discover</Text>
        <Text style={styles.sub}>Find creators on Vibelo to chat with.</Text>
        <StickerCard fill="ink" tilt={2} style={styles.radar}>
          <View style={styles.radarRow}>
            <Feather name="radio" size={28} color={colors.accent2} />
            <View style={styles.radarCopy}>
              <Text style={styles.radarHead}>Creators on Vibelo</Text>
              <Text style={styles.radarBody}>
                {people.length} {people.length === 1 ? 'creator' : 'creators'}
              </Text>
            </View>
          </View>
        </StickerCard>
      </View>

      {error ? (
        <Text accessibilityRole="alert" style={styles.sub}>
          {error}
        </Text>
      ) : null}
    </View>
  );

  return (
    <ScreenSafeArea style={styles.screen}>
      <FlatList
        style={styles.listFlex}
        data={people}
        keyExtractor={item => item.id}
        refreshing={loading}
        onRefresh={() => {
          void refresh();
        }}
        ListEmptyComponent={
          !loading && !error ? (
            <Text style={styles.sub}>No active creators to show.</Text>
          ) : undefined
        }
        ListHeaderComponent={listHeader}
        contentContainerStyle={styles.list}
        renderItem={({ item, index }) => {
          const CardWrap = reduceMotion ? View : Animated.View;
          const enter = reduceMotion
            ? undefined
            : FadeInDown.delay(index * 60).duration(220);

          return (
            <CardWrap entering={enter}>
              <StickerCard fill="paper">
                <View style={styles.radarRow}>
                  <AvatarBubble
                    name={item.displayName ?? '?'}
                    imageUri={item.avatarUrl ?? undefined}
                  />
                  <View style={styles.radarCopy}>
                    <Text style={styles.sectionTitle}>
                      {item.displayName ?? 'Vibelo user'}
                    </Text>
                    {item.vibe ? (
                      <Text style={styles.sub}>{item.vibe}</Text>
                    ) : null}
                  </View>
                </View>
                <View style={styles.cardActions}>
                  <PrimaryButton
                    label={item.hasMessaged ? 'Waved' : 'Send wave'}
                    variant="ghost"
                    disabled={item.hasMessaged}
                    loading={opening?.personId === item.id && opening.action === 'wave'}
                    style={styles.waveButton}
                    onPress={() => {
                      void openThread(item, 'wave');
                    }}
                  />
                  <PrimaryButton
                    label="Chat"
                    loading={opening?.personId === item.id && opening.action === 'chat'}
                    style={styles.chatButton}
                    onPress={() => {
                      void openThread(item, 'chat');
                    }}
                  />
                </View>
              </StickerCard>
            </CardWrap>
          );
        }}
      />
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  cardActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
    marginTop: space.sm,
  },
  waveButton: {
    flexGrow: 1,
  },
  chatButton: {
    flexGrow: 1,
  },
  screen: {
    backgroundColor: colors.paper,
  },
  listFlex: {
    flex: 1,
  },
  headerBlock: {
    gap: space.md,
    paddingBottom: space.sm,
  },
  hero: {
    gap: space.sm,
  },
  title: {
    fontFamily: type.display,
    fontSize: 28,
    color: colors.ink,
  },
  sub: {
    fontFamily: type.body,
    fontSize: 16,
    color: colors.ink2,
    lineHeight: 22,
  },
  radar: {
    marginTop: space.sm,
  },
  radarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  radarCopy: {
    flex: 1,
    minWidth: 0,
  },
  radarHead: {
    fontFamily: type.display,
    fontSize: 18,
    color: colors.accent2,
  },
  radarBody: {
    fontFamily: type.body,
    fontSize: 15,
    color: colors.paper3,
  },
  sectionTitle: {
    fontFamily: type.display,
    fontSize: 22,
    color: colors.ink,
  },
  list: {
    padding: space.lg,
    paddingTop: space.lg,
    gap: space.md,
    paddingBottom: space.xl,
  },
});
