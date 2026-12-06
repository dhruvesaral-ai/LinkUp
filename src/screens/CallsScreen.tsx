import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { voiceCallService, type Call } from '../services/voice-call.service';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenSafeArea } from '../components/ScreenSafeArea';
import { StickerCard } from '../components/StickerCard';
import type { RootStackParamList } from '../navigation/types';
import { colors, space, type } from '../theme/tokens';

export function CallsScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [calls, setCalls] = useState<Call[]>([]);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      let pending = false;
      const load = async () => {
        if (pending) return;
        pending = true;
        try {
          const result = await voiceCallService.listIncoming();
          if (active) {
            setCalls(result.calls);
            setError(undefined);
          }
        } catch (cause) {
          if (active)
            setError(
              cause instanceof Error ? cause.message : 'Could not load calls.',
            );
        } finally {
          pending = false;
          if (active) setLoading(false);
        }
      };
      void load();
      const timer = setInterval(() => {
        void load();
      }, 2500);
      return () => {
        active = false;
        clearInterval(timer);
      };
    }, []),
  );

  return (
    <ScreenSafeArea style={styles.screen}>
      <FlatList
        data={calls}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View>
            <Text style={styles.title}>Incoming calls</Text>
            {error ? (
              <Text accessibilityRole="alert" style={styles.body}>
                {error}
              </Text>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          <Text style={styles.body}>
            {loading ? 'Checking for calls…' : 'No incoming calls.'}
          </Text>
        }
        renderItem={({ item }) => (
          <StickerCard>
            <Text style={styles.body}>
              {item.caller?.displayName ?? 'Vibelo user'}
            </Text>
            <PrimaryButton
              label="Open invite"
              onPress={() =>
                navigation.navigate('VoiceCall', {
                  callId: item.id,
                  peerName: item.caller?.displayName ?? 'Vibelo user',
                })
              }
            />
          </StickerCard>
        )}
      />
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.paper },
  list: { padding: space.lg, gap: space.md },
  title: { fontFamily: type.display, fontSize: 28, color: colors.ink },
  body: { fontFamily: type.body, fontSize: 16, color: colors.ink2 },
});
