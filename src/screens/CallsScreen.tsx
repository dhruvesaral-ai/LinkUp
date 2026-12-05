import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { AvatarBubble } from '../components/AvatarBubble';
import { StickerCard } from '../components/StickerCard';
import { CALL_LOG } from '../data/mock';
import { RootStackParamList } from '../navigation/types';
import { colors, space, type } from '../theme/tokens';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function CallsScreen() {
  const navigation = useNavigation<Nav>();

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>Calls</Text>
        <Text style={styles.sub}>Voice and video from your threads.</Text>
      </View>

      <FlatList
        data={CALL_LOG}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <StickerCard style={styles.empty}>
            <Text style={styles.emptyTitle}>No calls yet</Text>
            <Text style={styles.emptyBody}>
              Start from a chat when you are ready to talk live.
            </Text>
          </StickerCard>
        }
        renderItem={({ item }) => (
          <StickerCard>
            <View style={styles.row}>
              <AvatarBubble name={item.peerName} />
              <View style={styles.meta}>
                <Text style={styles.name}>{item.peerName}</Text>
                <Text style={styles.when}>{item.when}</Text>
                <Text style={styles.kind}>
                  {item.kind === 'video' ? 'Video' : 'Voice'}, {item.direction}
                </Text>
              </View>
              <View style={styles.actions}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Voice call ${item.peerName}`}
                  onPress={() =>
                    navigation.navigate('VoiceCall', {
                      peerId: item.peerId,
                      peerName: item.peerName,
                    })
                  }
                  style={({ pressed }) => [
                    styles.iconHit,
                    pressed && styles.pressedHit,
                  ]}>
                  <Feather name="phone" size={22} color={colors.ink} />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Video call ${item.peerName}`}
                  onPress={() =>
                    navigation.navigate('VideoCall', {
                      peerId: item.peerId,
                      peerName: item.peerName,
                    })
                  }
                  style={({ pressed }) => [
                    styles.iconHit,
                    pressed && styles.pressedHit,
                  ]}>
                  <Feather name="video" size={22} color={colors.ink} />
                </Pressable>
              </View>
            </View>
          </StickerCard>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  header: {
    padding: space.lg,
    gap: space.xs,
  },
  title: {
    fontFamily: type.display,
    fontSize: 28,
    color: colors.ink,
  },
  sub: {
    fontFamily: type.body,
    fontSize: 15,
    color: colors.muted,
  },
  list: {
    paddingHorizontal: space.lg,
    gap: space.md,
    paddingBottom: space.xl,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  meta: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    fontFamily: type.body,
    fontSize: 17,
    fontWeight: '700',
    color: colors.ink,
  },
  when: {
    fontFamily: type.body,
    fontSize: 13,
    color: colors.muted,
    marginTop: 2,
  },
  kind: {
    fontFamily: type.body,
    fontSize: 14,
    color: colors.ink2,
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    gap: space.sm,
  },
  iconHit: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    borderWidth: 2,
    borderColor: colors.ink,
    backgroundColor: colors.paper3,
  },
  pressedHit: {
    opacity: 0.85,
  },
  empty: {
    marginTop: space.md,
  },
  emptyTitle: {
    fontFamily: type.display,
    fontSize: 20,
    color: colors.ink,
    marginBottom: space.xs,
  },
  emptyBody: {
    fontFamily: type.body,
    fontSize: 15,
    color: colors.ink2,
  },
});