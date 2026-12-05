import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  FadeInDown,
  useReducedMotion,
} from 'react-native-reanimated';
import Feather from 'react-native-vector-icons/Feather';
import { AvatarBubble } from '../components/AvatarBubble';
import { PrimaryButton } from '../components/PrimaryButton';
import { StickerCard } from '../components/StickerCard';
import { NEARBY } from '../data/mock';
import { RootStackParamList } from '../navigation/types';
import { STORAGE_KEYS } from '../storage/keys';
import { colors, space, type } from '../theme/tokens';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function DiscoverScreen() {
  const navigation = useNavigation<Nav>();
  const reduceMotion = useReducedMotion();
  const [sent, setSent] = useState<Set<string>>(new Set());

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEYS.sentRequests).then(raw => {
      if (raw) {
        setSent(new Set(JSON.parse(raw) as string[]));
      }
    });
  }, []);

  const sendWave = useCallback(async (id: string) => {
    const next = new Set(sent);
    next.add(id);
    setSent(next);
    await AsyncStorage.setItem(
      STORAGE_KEYS.sentRequests,
      JSON.stringify([...next]),
    );
  }, [sent]);

  const openChat = (peerId: string, peerName: string) => {
  const chatId = peerId === 'p1' ? 'c1' : 'c2';
    navigation.navigate('ChatThread', { chatId, peerName });
  };

  return (
    <View style={styles.screen}>
      <View style={styles.hero}>
        <Text style={styles.title}>Nearby</Text>
        <Text style={styles.sub}>
          Friends-on-radar updates as you move. Wave to start a chat.
        </Text>
        <StickerCard fill="ink" tilt={2} style={styles.radar}>
          <View style={styles.radarRow}>
            <Feather name="radio" size={28} color={colors.accent2} />
            <View style={styles.radarCopy}>
              <Text style={styles.radarHead}>Scanning</Text>
              <Text style={styles.radarBody}>
                {NEARBY.length} people match your interests right now
              </Text>
            </View>
          </View>
        </StickerCard>
      </View>

      <FlatList
        data={NEARBY}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item, index }) => {
          const waved = sent.has(item.id);
          const CardWrap = reduceMotion ? View : Animated.View;
          const enter = reduceMotion
            ? undefined
            : FadeInDown.delay(index * 60).duration(220);

          return (
            <CardWrap entering={enter}>
              <StickerCard tilt={index % 2 === 0 ? -1.5 : 1.5}>
                <View style={styles.personRow}>
                  <AvatarBubble name={item.name} />
                  <View style={styles.personMeta}>
                    <Text style={styles.name}>{item.name}</Text>
                    <Text style={styles.meta}>{item.vibe}</Text>
                    <Text style={styles.meta}>{item.distanceLabel}</Text>
                    <Text style={styles.meta}>
                      Both into {item.mutualInterest}
                    </Text>
                  </View>
                </View>
                <View style={styles.actions}>
                  <PrimaryButton
                    label={waved ? 'Wave sent' : 'Send wave'}
                    disabled={waved}
                    onPress={() => sendWave(item.id)}
                    style={styles.actionBtn}
                  />
                  <PrimaryButton
                    label="Chat"
                    variant="ghost"
                    onPress={() => openChat(item.id, item.name)}
                    style={styles.actionBtn}
                  />
                </View>
              </StickerCard>
            </CardWrap>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  hero: {
    padding: space.lg,
    paddingBottom: space.sm,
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
  list: {
    padding: space.lg,
    paddingTop: 0,
    gap: space.md,
  },
  personRow: {
    flexDirection: 'row',
    gap: space.md,
    marginBottom: space.md,
  },
  personMeta: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    fontFamily: type.body,
    fontSize: 18,
    fontWeight: '700',
    color: colors.ink,
  },
  meta: {
    fontFamily: type.body,
    fontSize: 14,
    color: colors.muted,
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    gap: space.sm,
  },
  actionBtn: {
    flex: 1,
  },
});