import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '../components/PrimaryButton';
import { RootStackParamList } from '../navigation/types';
import { colors, radii, space, type } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'VideoCall'>;

export function VideoCallScreen({ navigation, route }: Props) {
  const { peerName } = route.params;

  return (
    <View style={styles.screen}>
      <View style={styles.remote}>
        <Text style={styles.placeholder}>Remote video</Text>
        <Text style={styles.peer}>{peerName}</Text>
      </View>
      <View style={styles.local}>
        <Text style={styles.localLabel}>You</Text>
      </View>
      <View style={styles.bar}>
        <Text style={styles.status}>Video call · preview</Text>
        <PrimaryButton label="Leave" onPress={() => navigation.goBack()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.ink,
  },
  remote: {
    flex: 1,
    margin: space.md,
    borderRadius: radii.photo,
    borderWidth: 6,
    borderColor: colors.white,
    backgroundColor: colors.ink2,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
  },
  placeholder: {
    fontFamily: type.body,
    fontSize: 16,
    color: colors.muted,
  },
  peer: {
    fontFamily: type.display,
    fontSize: 22,
    color: colors.paper3,
  },
  local: {
    position: 'absolute',
    right: space.lg,
    bottom: 120,
    width: 112,
    height: 148,
    borderRadius: radii.card,
    borderWidth: 5,
    borderColor: colors.white,
    backgroundColor: colors.slot,
    alignItems: 'center',
    justifyContent: 'center',
  },
  localLabel: {
    fontFamily: type.body,
    fontSize: 14,
    fontWeight: '700',
    color: colors.ink,
  },
  bar: {
    padding: space.lg,
    gap: space.md,
    backgroundColor: colors.paper,
    borderTopWidth: 2,
    borderColor: colors.rule,
  },
  status: {
    fontFamily: type.body,
    fontSize: 14,
    fontWeight: '700',
    color: colors.muted,
    textAlign: 'center',
  },
});