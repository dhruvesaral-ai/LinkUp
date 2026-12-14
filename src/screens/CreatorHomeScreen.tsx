import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import {
  useNavigation,
  type CompositeNavigationProp,
} from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { ScreenSafeArea } from '../components/ScreenSafeArea';
import { SoftButton } from '../components/SoftButton';
import { useProfileContext } from '../context/ProfileContext';
import type { MainTabParamList, RootStackParamList } from '../navigation/types';
import { accountService } from '../services/account.service';
import { colors, radii, space, typography } from '../theme/tokens';

type Navigation = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'CreatorHome'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export function CreatorHomeScreen() {
  const navigation = useNavigation<Navigation>();
  const { account, acceptAccount } = useProfileContext();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const creator = account?.creatorProfile;
  const online = Boolean(creator?.isOnline);

  async function changeAvailability() {
    if (busy || !account || !creator) return;
    setBusy(true);
    setError('');
    try {
      const next = await accountService.setCreatorAvailability(!online);
      await acceptAccount({
        ...account,
        creatorProfile: { ...creator, isOnline: next.isOnline },
      });
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Could not update your availability.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScreenSafeArea style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[typography.headlineLg, styles.text]}>
          Creator dashboard
        </Text>
        <View style={styles.card}>
          <Text style={[typography.titleMd, styles.text]}>
            {online ? 'Online' : 'Offline'}
          </Text>
          <Text style={[typography.bodyMd, styles.text]}>
            {creator?.mediaReady
              ? online
                ? 'Customers can call you now.'
                : 'Go online when you’re ready to take calls.'
              : 'Add two photos and a voice intro to go online.'}
          </Text>
          <SoftButton
            label={online ? 'Go offline' : 'Go online'}
            loading={busy}
            disabled={!online && !creator?.mediaReady}
            onPress={() => void changeAvailability()}
          />
        </View>
        {!!error && (
          <Text
            accessibilityRole="alert"
            style={[typography.bodySm, styles.error]}
          >
            {error}
          </Text>
        )}
        <SoftButton
          label="Customer messages"
          icon="message-circle"
          variant="secondary"
          onPress={() => navigation.navigate('Chats')}
        />
        <SoftButton
          label="Call history"
          icon="phone"
          variant="secondary"
          onPress={() => navigation.navigate('Calls')}
        />
        <SoftButton
          label="Manage photos and voice intro"
          icon="image"
          variant="secondary"
          onPress={() => navigation.navigate('CreatorMedia')}
        />
      </ScrollView>
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.surface },
  content: { padding: space.pageMargin, gap: space.md },
  card: {
    padding: space.lg,
    gap: space.sm,
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderColor: colors.border,
    borderWidth: 1,
  },
  text: { color: colors.onSurface },
  error: { color: colors.error },
});
