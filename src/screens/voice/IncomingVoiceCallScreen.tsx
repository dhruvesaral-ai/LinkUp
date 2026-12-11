import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import {
  PERMISSIONS,
  requestMultiple,
  RESULTS,
} from 'react-native-permissions';
import { voiceCallService } from '../../services/voice-call.service';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'IncomingVoiceCall'>;

export function IncomingVoiceCallScreen({ navigation, route }: Props) {
  const {
    callId,
    callerId,
    peerName,
    peerAvatar,
    expiresAt,
    mode = 'voice',
  } = route.params;
  const isVideo = mode === 'video';
  const [busy, setBusy] = useState(false);
  const actionPending = useRef(false);

  useEffect(() => {
    let current = true;
    let timer: ReturnType<typeof setTimeout>;
    async function checkCall() {
      try {
        if (actionPending.current) return;
        const { call } = await voiceCallService.getCall(callId);
        if (
          current &&
          !actionPending.current &&
          (call.status !== 'RINGING' || Date.parse(expiresAt) <= Date.now())
        ) {
          navigation.goBack();
          return;
        }
      } catch {
        if (
          current &&
          !actionPending.current &&
          Date.parse(expiresAt) <= Date.now()
        ) {
          navigation.goBack();
          return;
        }
      } finally {
        if (current) timer = setTimeout(() => void checkCall(), 2_000);
      }
    }
    void checkCall();
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [callId, expiresAt, navigation]);

  async function respond(action: 'accept' | 'decline') {
    if (actionPending.current) return;
    actionPending.current = true;
    setBusy(true);
    try {
      if (action === 'accept') {
        const nativePermissions =
          Platform.OS === 'ios'
            ? ([PERMISSIONS.IOS.MICROPHONE, PERMISSIONS.IOS.CAMERA] as const)
            : ([
                PERMISSIONS.ANDROID.RECORD_AUDIO,
                PERMISSIONS.ANDROID.CAMERA,
              ] as const);
        const permissions = isVideo
          ? [...nativePermissions]
          : [nativePermissions[0]];
        const statuses = await requestMultiple(permissions);
        if (
          !permissions.every(
            permission => statuses[permission] === RESULTS.GRANTED,
          )
        ) {
          Alert.alert(
            isVideo
              ? 'Camera and microphone access needed'
              : 'Microphone access needed',
            'Enable access in Settings to answer this call.',
          );
          return;
        }
      }
      await voiceCallService.updateCall(callId, action);
      if (action === 'decline') navigation.goBack();
      else
        navigation.replace('VoiceCall', {
          mode,
          callId,
          peerName,
          peerAvatar,
          creatorId: callerId,
        });
    } catch (error) {
      Alert.alert(
        'Could not update call',
        error instanceof Error ? error.message : 'Try again.',
      );
    } finally {
      actionPending.current = false;
      setBusy(false);
    }
  }

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}
    >
      <View style={styles.topRow}>
        <View style={styles.statusPill}>
          <MaterialIcons
            name={isVideo ? 'videocam' : 'call'}
            size={18}
            color={colors.onPrimaryLight}
          />
          <Text style={[typography.labelMd, styles.statusText]}>
            Incoming {mode} call
          </Text>
        </View>
      </View>

      <View style={styles.center}>
        <View style={styles.ringWrap}>
          {peerAvatar ? (
            <Image
              source={{ uri: peerAvatar }}
              style={styles.avatar}
              resizeMode="cover"
            />
          ) : (
            <MaterialIcons
              name="person"
              size={80}
              color={colors.onSurfaceVariant}
            />
          )}
        </View>

        <View style={styles.identity}>
          <View style={styles.nameRow}>
            <Text style={[typography.headlineLg, styles.name]}>{peerName}</Text>
          </View>
        </View>
      </View>

      <View style={styles.controlsRow}>
        <View style={styles.controlItem}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Decline ${mode} call`}
            disabled={busy}
            onPress={() => void respond('decline')}
            style={({ pressed }) => [
              styles.circleBtn,
              styles.declineBtn,
              pressed && styles.btnPressed,
            ]}
          >
            <MaterialIcons name="call-end" size={28} color={colors.onError} />
          </Pressable>
          <Text style={[typography.labelMd, styles.declineLabel]}>Decline</Text>
        </View>

        <View style={styles.controlItem}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Accept ${mode} call`}
            disabled={busy}
            onPress={() => void respond('accept')}
            style={({ pressed }) => [
              styles.circleBtn,
              styles.acceptBtn,
              pressed && styles.btnPressed,
            ]}
          >
            <MaterialIcons
              name={isVideo ? 'videocam' : 'call'}
              size={28}
              color={colors.onSuccess}
            />
          </Pressable>
          <Text style={[typography.labelMd, styles.acceptLabel]}>Accept</Text>
        </View>
      </View>
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surface,
    justifyContent: 'space-between',
    paddingHorizontal: space.pageMargin,
    paddingTop: 40,
    paddingBottom: 48,
  },
  topRow: {
    alignItems: 'center',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statusText: {
    color: colors.onPrimaryLight,
  },
  center: {
    alignItems: 'center',
    gap: space.lg,
  },
  ringWrap: {
    width: 208,
    height: 208,
    borderRadius: radii.pill,
    borderWidth: 2,
    borderColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 160,
    height: 160,
    borderRadius: radii.pill,
    borderWidth: 4,
    borderColor: colors.surfaceCard,
    backgroundColor: colors.surfaceSecondary,
  },
  identity: {
    alignItems: 'center',
    gap: space.sm,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  name: {
    color: colors.onSurface,
  },
  ratePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rateText: {
    color: colors.onSurface,
    fontVariant: ['tabular-nums'],
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: space.lg,
  },
  controlItem: {
    alignItems: 'center',
    gap: space.sm,
  },
  circleBtn: {
    width: 64,
    height: 64,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  declineBtn: {
    backgroundColor: colors.error,
  },
  acceptBtn: {
    backgroundColor: colors.success,
  },
  btnPressed: {
    opacity: 0.88,
  },
  declineLabel: {
    color: colors.onSurfaceVariant,
  },
  acceptLabel: {
    color: colors.onSurface,
  },
});
