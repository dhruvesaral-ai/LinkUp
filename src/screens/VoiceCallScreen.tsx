import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { AvatarBubble } from '../components/AvatarBubble';
import { PrimaryButton } from '../components/PrimaryButton';
import { RootStackParamList } from '../navigation/types';
import { colors, motion, space, type } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'VoiceCall'>;

export function VoiceCallScreen({ navigation, route }: Props) {
  const { peerName } = route.params;
  const pulse = useSharedValue(1);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) {
      return;
    }
    pulse.value = withRepeat(
      withTiming(1.08, { duration: motion.short * 4, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
  }, [pulse, reduceMotion]);

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
    opacity: reduceMotion ? 1 : 0.35 + (pulse.value - 1) * 3,
  }));

  return (
    <View style={styles.screen}>
      <Text style={styles.status}>Voice call · connecting</Text>
      <View style={styles.stage}>
        <Animated.View style={[styles.ring, ringStyle]} />
        <AvatarBubble name={peerName} size={120} />
      </View>
      <Text style={styles.name}>{peerName}</Text>
      <Text style={styles.hint}>
        Wire WebRTC or your telephony SDK here. This screen is the live call shell.
      </Text>
      <View style={styles.controls}>
        <PrimaryButton
          label="End call"
          onPress={() => navigation.goBack()}
          style={styles.end}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.ink,
    padding: space.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.lg,
  },
  status: {
    fontFamily: type.body,
    fontSize: 14,
    fontWeight: '700',
    color: colors.accent2,
  },
  stage: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 160,
    height: 160,
  },
  ring: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 4,
    borderColor: colors.accent,
  },
  name: {
    fontFamily: type.display,
    fontSize: 26,
    color: colors.paper3,
  },
  hint: {
    fontFamily: type.body,
    fontSize: 15,
    color: colors.rule,
    textAlign: 'center',
    maxWidth: 300,
    lineHeight: 22,
  },
  controls: {
    width: '100%',
    marginTop: space.lg,
  },
  end: {
    backgroundColor: colors.accentDeep,
  },
});