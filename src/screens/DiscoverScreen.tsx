import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeInDown,
  useReducedMotion,
} from 'react-native-reanimated';
import Feather from 'react-native-vector-icons/Feather';
import { accountService, type Person } from '../services/account.service';
import { chatService } from '../services/chat.service';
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
  const [opening, setOpening] = useState<string>();

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const result = await accountService.people();
      setPeople(result.people);
      setError(undefined);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load people.');
    } finally {
      setLoading(false);
    }
  }, []);
  useFocusEffect(useCallback(() => { void refresh(); }, [refresh]));

  const openThread = async (person: Person) => {
    setOpening(person.id);
    try {
      const { conversation } = await chatService.openChat(person.id);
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
        'Could not open chat',
        cause instanceof Error ? cause.message : undefined,
      );
    } finally {
      setOpening(undefined);
    }
  };

  const listHeader = (
    <View style={styles.headerBlock}>
      <View style={styles.hero}>
        <Text style={styles.title}>Discover</Text>
        <Text style={styles.sub}>Find people on Vibelo to chat with.</Text>
        <StickerCard fill="ink" tilt={2} style={styles.radar}>
          <View style={styles.radarRow}>
            <Feather name="radio" size={28} color={colors.accent2} />
            <View style={styles.radarCopy}>
              <Text style={styles.radarHead}>People on Vibelo</Text>
              <Text style={styles.radarBody}>
                {people.length} {people.length === 1 ? 'person' : 'people'} nearby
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
            <Text style={styles.sub}>No other profiles yet.</Text>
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
                <PrimaryButton
                  label="Chat"
                  loading={opening === item.id}
                  disabled={opening !== undefined}
                  onPress={() => {
                    void openThread(item);
                  }}
                />
              </StickerCard>
            </CardWrap>
          );
        }}
      />
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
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
