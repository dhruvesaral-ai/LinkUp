import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useRef, useState } from 'react';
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
import { BlockConfirmationSheet } from '../components/chat/BlockConfirmationSheet';
import { ReportCreatorSheet } from '../components/safety/ReportCreatorSheet';
import { ScreenSafeArea } from '../components/ScreenSafeArea';
import { SkeletonBox } from '../components/system/SkeletonBox';
import { VerifiedBadge } from '../components/VerifiedBadge';
import { VideoSafetyOptionsSheet } from '../components/video/VideoSafetyOptionsSheet';
import {
  AudioOutputSheet,
  type AudioRoute,
} from '../components/voice/AudioOutputSheet';
import { useProfileSettings } from '../context/ProfileSettingsContext';
import type { IRtcEngine, IRtcEngineEventHandler } from 'react-native-agora';
import { voiceCallService } from '../services/voice-call.service';
import { findMockCreator } from '../data/mockCreators';
import type { RootStackParamList } from '../navigation/types';
import { colors, radii, space, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'VoiceCall'>;

function formatDuration(totalSeconds: number) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

export function VoiceCallScreen({ navigation, route }: Props) {
  const {
    callId,
    peerName,
    peerAvatar,
    creatorId,
    creator: routeCreator,
  } = route.params;
  const creator = routeCreator ?? findMockCreator(creatorId, peerName);
  const avatar = callId ? peerAvatar : creator.photos[0];
  const verified = !callId && creator.isVerified;
  const peer = callId
    ? {
        ...creator,
        id: creatorId ?? '',
        fullName: peerName,
        firstName: peerName,
        photos: avatar ? [avatar] : [],
        isVerified: false,
      }
    : creator;
  const { blockCreatorAccount } = useProfileSettings();

  const [phase, setPhase] = useState<'outgoing' | 'active'>('outgoing');
  const [callStatus, setCallStatus] = useState(
    callId ? 'Connecting…' : 'Starting call…',
  );
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [audioRoute, setAudioRoute] = useState<AudioRoute>('earpiece');
  const [reconnecting, setReconnecting] = useState(false);
  const [audioSheetOpen, setAudioSheetOpen] = useState(false);
  const [safetyOpen, setSafetyOpen] = useState(false);
  const [reportSheetOpen, setReportSheetOpen] = useState(false);
  const [reportDefaultCat, setReportDefaultCat] = useState<
    'Inappropriate behaviour' | 'Harassment or abusive language'
  >('Inappropriate behaviour');
  const [blockOpen, setBlockOpen] = useState(false);
  const engineRef = useRef<IRtcEngine | null>(null);
  const remoteJoinedAt = useRef<number | undefined>(undefined);

  const showSummary = useCallback(
    (duration: string) => {
      if (callId) {
        Alert.alert('Voice call ended', `Duration: ${duration}`);
        navigation.goBack();
        return;
      }
      navigation.replace('CallOutcome', {
        outcome: 'summary',
        creatorId: creatorId ?? '',
        peerName,
        creator: routeCreator,
        durationLabel: duration,
      });
    },
    [callId, creatorId, navigation, peerName, routeCreator],
  );

  useEffect(() => {
    let current = true;
    let id = callId;
    let engine: IRtcEngine | undefined;
    let handlers: IRtcEngineEventHandler | undefined;
    let connectionDeadline: number | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;

    function closeWithError(error: unknown) {
      if (!current) return;
      Alert.alert(
        'Voice call unavailable',
        error instanceof Error ? error.message : 'Please try again.',
      );
      navigation.goBack();
    }

    async function join(idToJoin: string) {
      const [agora, credentials] = await Promise.all([
        import('react-native-agora'),
        voiceCallService.getToken(idToJoin),
      ]);
      if (!current) return;
      const rtc = agora.createAgoraRtcEngine();
      engine = rtc;
      engineRef.current = rtc;
      if (
        rtc.initialize({
          appId: credentials.appId,
          channelProfile: agora.ChannelProfileType.ChannelProfileCommunication,
        }) !== 0
      )
        throw new Error('Could not initialize voice audio.');
      handlers = {
        onUserJoined: () => {
          if (!current) return;
          remoteJoinedAt.current ??= Date.now();
          setPhase('active');
          setReconnecting(false);
        },
        onUserOffline: () => {
          if (current) setReconnecting(true);
        },
        onConnectionStateChanged: (_connection, state) => {
          if (!current) return;
          if (state === agora.ConnectionStateType.ConnectionStateFailed) {
            closeWithError(new Error('The audio connection was lost.'));
          } else if (
            state === agora.ConnectionStateType.ConnectionStateReconnecting
          ) {
            setReconnecting(true);
          } else if (
            state === agora.ConnectionStateType.ConnectionStateConnected
          ) {
            setReconnecting(false);
          }
        },
        onTokenPrivilegeWillExpire: () => {
          void voiceCallService
            .getToken(idToJoin)
            .then(({ token }) => {
              if (current && rtc.renewToken(token) !== 0)
                throw new Error('Could not renew the audio connection.');
            })
            .catch(closeWithError);
        },
      };
      rtc.registerEventHandler(handlers);
      rtc.enableAudio();
      rtc.disableVideo();
      rtc.setDefaultAudioRouteToSpeakerphone(false);
      const result = rtc.joinChannel(
        credentials.token,
        credentials.channel,
        credentials.uid,
        {
          publishMicrophoneTrack: true,
          autoSubscribeAudio: true,
        },
      );
      if (result !== 0) throw new Error('Could not join the voice call.');
    }

    async function poll() {
      if (!id || !current) return;
      try {
        const { call } = await voiceCallService.getCall(id);
        if (!current) return;
        if (
          call.status === 'DECLINED' ||
          call.status === 'ENDED' ||
          Date.parse(call.expiresAt) <= Date.now()
        ) {
          if (remoteJoinedAt.current !== undefined) {
            showSummary(
              formatDuration(
                Math.floor((Date.now() - remoteJoinedAt.current) / 1000),
              ),
            );
          } else {
            Alert.alert(
              call.status === 'DECLINED' ? 'Call declined' : 'Call ended',
            );
            navigation.goBack();
          }
          return;
        }
        if (call.status === 'ACCEPTED' && !engine) {
          setCallStatus('Connecting…');
          connectionDeadline = Date.now() + 35_000;
          try {
            await join(id);
          } catch (error) {
            closeWithError(error);
            return;
          }
        }
      } catch {
        // Keep the media connection up through a temporary signaling failure.
      }
      if (!current) return;
      if (
        connectionDeadline &&
        !remoteJoinedAt.current &&
        Date.now() >= connectionDeadline
      ) {
        closeWithError(new Error('The other participant could not connect.'));
        return;
      }
      timer = setTimeout(() => void poll(), 2_000);
    }

    async function start() {
      try {
        if (!id) {
          if (!creatorId)
            throw new Error('A creator is required to start this call.');
          const { call } = await voiceCallService.invite(creatorId);
          id = call.id;
          if (!current) {
            void voiceCallService.updateCall(id, 'end').catch(() => {});
            return;
          }
          setCallStatus('Calling…');
        }
        void poll();
      } catch (error) {
        closeWithError(error);
      }
    }

    void start();
    return () => {
      current = false;
      clearTimeout(timer);
      if (engine) {
        if (handlers) engine.unregisterEventHandler(handlers);
        engine.leaveChannel();
        engine.release();
      }
      engineRef.current = null;
      if (id) void voiceCallService.updateCall(id, 'end').catch(() => {});
    };
  }, [callId, creatorId, navigation, showSummary]);

  useEffect(() => {
    if (phase !== 'active') return;
    const timer = setInterval(() => {
      if (remoteJoinedAt.current !== undefined)
        setElapsedSeconds(
          Math.floor((Date.now() - remoteJoinedAt.current) / 1000),
        );
    }, 1_000);
    return () => clearInterval(timer);
  }, [phase]);

  function toggleMute() {
    if (engineRef.current?.muteLocalAudioStream(!muted) === 0) setMuted(!muted);
  }

  function changeAudioRoute(next: AudioRoute) {
    const engine = engineRef.current;
    if (!engine) return;
    if (Platform.OS === 'android') {
      engine.setRouteInCommunicationMode(
        { earpiece: 1, speaker: 3, bluetooth: 5 }[next],
      );
    } else if (engine.setEnableSpeakerphone(next === 'speaker') !== 0) {
      return;
    }
    setAudioRoute(next);
  }

  const handleCancelOutgoing = () => navigation.goBack();

  function handleEndActive() {
    showSummary(formatDuration(elapsedSeconds));
  }

  if (phase === 'outgoing') {
    return (
      <ScreenSafeArea
        edges={['top', 'bottom', 'left', 'right']}
        style={styles.outgoingScreen}
      >
        <View style={[styles.center, styles.outgoingCenter]}>
          <View style={styles.ringOuter}>
            <View style={styles.ringMiddle}>
              <View style={styles.ringInner}>
                <Image
                  source={avatar ? { uri: avatar } : undefined}
                  style={styles.outgoingAvatar}
                  resizeMode="cover"
                />
              </View>
            </View>
          </View>

          <View style={styles.identity}>
            <View style={styles.nameRow}>
              <Text style={[typography.headlineLg, styles.name]}>
                {peerName}
              </Text>
              {verified ? <VerifiedBadge size={22} /> : null}
            </View>
            <Text style={[typography.bodyLg, styles.callingText]}>
              {callStatus}
            </Text>
          </View>
        </View>

        <View style={styles.outgoingFooter}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="End call"
            onPress={handleCancelOutgoing}
            style={({ pressed }) => [
              styles.endCallCircle,
              pressed && styles.pressedFade,
            ]}
          >
            <MaterialIcons name="call-end" size={28} color={colors.onError} />
          </Pressable>
          <Text style={[typography.labelMd, styles.cancelLabel]}>
            Cancel call
          </Text>
        </View>
      </ScreenSafeArea>
    );
  }

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.activeScreen}
    >
      <View style={styles.activeTopGroup}>
        <View style={styles.activeTopRow}>
          <View style={styles.topRightActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Report or safety options"
              onPress={() => setSafetyOpen(true)}
              style={styles.iconCircle}
            >
              <MaterialIcons name="shield" size={20} color={colors.onSurface} />
            </Pressable>
          </View>
        </View>

        {reconnecting ? (
          <View style={styles.reconnectCard}>
            <MaterialIcons
              name="wifi-off"
              size={20}
              color={colors.onSurfaceVariant}
            />
            <Text style={[typography.bodySm, styles.reconnectText]}>
              Trying to restore the audio connection.
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.center}>
        {reconnecting ? (
          <View style={styles.reconnectRing}>
            <Image
              source={avatar ? { uri: avatar } : undefined}
              style={styles.activeAvatar}
              resizeMode="cover"
            />
            <SkeletonBox
              width={44}
              height={8}
              borderRadius={radii.pill}
              style={styles.reconnectPlaceholder}
            />
          </View>
        ) : (
          <View style={styles.avatarWrap}>
            <Image
              source={avatar ? { uri: avatar } : undefined}
              style={styles.activeAvatar}
              resizeMode="cover"
            />
            <View style={styles.onlineDot} />
          </View>
        )}

        <View style={styles.identity}>
          <View style={styles.nameRow}>
            <Text style={[typography.headlineLg, styles.name]}>{peerName}</Text>
            {verified ? <VerifiedBadge size={22} /> : null}
          </View>

          {reconnecting ? (
            <Text style={[typography.bodyLg, styles.callingText]}>
              Reconnecting...
            </Text>
          ) : (
            <View style={styles.timerRow}>
              <Text style={[typography.bodyMd, styles.connectedText]}>
                Connected
              </Text>
              <Text style={styles.connectedText}>·</Text>
              <Text style={[typography.labelLg, styles.durationText]}>
                {formatDuration(elapsedSeconds)}
              </Text>
            </View>
          )}
        </View>
      </View>

      {reconnecting ? (
        <View style={styles.outgoingFooter}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="End call"
            onPress={handleEndActive}
            style={({ pressed }) => [
              styles.endCallCircle,
              pressed && styles.pressedFade,
            ]}
          >
            <MaterialIcons name="call-end" size={26} color={colors.onError} />
          </Pressable>
          <Text style={[typography.labelMd, styles.cancelLabel]}>End call</Text>
        </View>
      ) : (
        <View style={styles.controlsGrid}>
          <View style={styles.controlCol}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: muted }}
              accessibilityLabel={
                muted ? 'Unmute microphone' : 'Mute microphone'
              }
              onPress={toggleMute}
              style={[
                styles.controlCircle,
                muted ? styles.controlActive : styles.controlIdle,
              ]}
            >
              <MaterialIcons
                name={muted ? 'mic-off' : 'mic'}
                size={26}
                color={muted ? colors.onPrimary : colors.onSurfaceSecondary}
              />
            </Pressable>
            <Text style={[typography.labelSm, styles.controlLabel]}>Mute</Text>
          </View>

          <View style={styles.controlCol}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: audioRoute === 'speaker' }}
              accessibilityLabel="Speaker audio output"
              onPress={() =>
                changeAudioRoute(
                  audioRoute === 'speaker' ? 'earpiece' : 'speaker',
                )
              }
              style={[
                styles.controlCircle,
                audioRoute === 'speaker'
                  ? styles.controlActive
                  : styles.controlIdle,
              ]}
            >
              <MaterialIcons
                name="volume-up"
                size={26}
                color={
                  audioRoute === 'speaker'
                    ? colors.onPrimary
                    : colors.onSurfaceSecondary
                }
              />
            </Pressable>
            <Text style={[typography.labelSm, styles.controlLabel]}>
              Speaker
            </Text>
          </View>

          <View style={styles.controlCol}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Audio output"
              onPress={() => setAudioSheetOpen(true)}
              style={[
                styles.controlCircle,
                audioRoute === 'bluetooth'
                  ? styles.controlActive
                  : styles.controlIdle,
              ]}
            >
              <MaterialIcons
                name="bluetooth-audio"
                size={26}
                color={
                  audioRoute === 'bluetooth'
                    ? colors.onPrimary
                    : colors.onSurfaceSecondary
                }
              />
            </Pressable>
            <Text style={[typography.labelSm, styles.controlLabel]}>Audio</Text>
          </View>

          <View style={styles.controlCol}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="End call"
              onPress={handleEndActive}
              style={({ pressed }) => [
                styles.endCallCircle,
                pressed && styles.pressedFade,
              ]}
            >
              <MaterialIcons name="call-end" size={26} color={colors.onError} />
            </Pressable>
            <Text style={[typography.labelSm, styles.endLabel]}>End</Text>
          </View>
        </View>
      )}

      <AudioOutputSheet
        visible={audioSheetOpen}
        selected={audioRoute}
        onSelect={changeAudioRoute}
        onDone={() => setAudioSheetOpen(false)}
      />

      <VideoSafetyOptionsSheet
        visible={safetyOpen}
        creatorName={peerName}
        creatorAvatarUri={avatar}
        callSubtitle={`Voice call · ${formatDuration(elapsedSeconds)}`}
        onReportBehaviour={() => {
          setSafetyOpen(false);
          setReportDefaultCat('Inappropriate behaviour');
          setReportSheetOpen(true);
        }}
        onReportHarassment={() => {
          setSafetyOpen(false);
          setReportDefaultCat('Harassment or abusive language');
          setReportSheetOpen(true);
        }}
        onBlockCreator={() => {
          setSafetyOpen(false);
          setBlockOpen(true);
        }}
        onEndCall={() => {
          setSafetyOpen(false);
          handleEndActive();
        }}
        onClose={() => setSafetyOpen(false)}
      />

      <ReportCreatorSheet
        visible={reportSheetOpen}
        creatorName={peerName}
        creatorAvatarUri={avatar}
        initialCategory={reportDefaultCat}
        onContinue={category => {
          setReportSheetOpen(false);
          navigation.replace('ReportDetails', {
            creatorId: peer.id,
            creatorName: peerName,
            creatorAvatarUri: avatar,
            category,
            relatedSession: `Voice call · ${formatDuration(elapsedSeconds)}`,
          });
        }}
        onClose={() => setReportSheetOpen(false)}
      />

      <BlockConfirmationSheet
        visible={blockOpen}
        creatorName={peerName}
        creatorAvatarUri={avatar}
        onConfirmBlock={() => {
          setBlockOpen(false);
          blockCreatorAccount(peer);
          navigation.popToTop();
        }}
        onCancel={() => setBlockOpen(false)}
      />
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  outgoingScreen: {
    backgroundColor: colors.surface,
    justifyContent: 'space-between',
    paddingHorizontal: space.pageMargin,
    paddingTop: space.lg,
    paddingBottom: 48,
  },
  outgoingCenter: { flex: 1, justifyContent: 'center' },
  center: {
    alignItems: 'center',
    gap: space.lg,
  },
  ringOuter: {
    width: 256,
    height: 256,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringMiddle: {
    width: 224,
    height: 224,
    borderRadius: radii.pill,
    borderWidth: 2,
    borderColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringInner: {
    width: 192,
    height: 192,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outgoingAvatar: {
    width: 160,
    height: 160,
    borderRadius: radii.pill,
    borderWidth: 4,
    borderColor: colors.surfaceCard,
    backgroundColor: colors.surfaceSecondary,
  },
  identity: {
    alignItems: 'center',
    gap: 6,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  name: {
    color: colors.onSurface,
  },
  callingText: {
    color: colors.onSurfaceVariant,
  },
  outgoingFooter: {
    alignItems: 'center',
    gap: 12,
  },
  endCallCircle: {
    width: 64,
    height: 64,
    borderRadius: radii.pill,
    backgroundColor: colors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressedFade: {
    opacity: 0.88,
  },
  cancelLabel: {
    color: colors.onSurfaceVariant,
  },
  activeScreen: {
    backgroundColor: colors.surface,
    justifyContent: 'space-between',
    paddingHorizontal: space.pageMargin,
    paddingTop: 20,
    paddingBottom: 40,
  },
  activeTopGroup: {
    gap: 12,
  },
  activeTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  topRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reconnectCard: {
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: space.md,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  reconnectText: {
    flex: 1,
    color: colors.onSurfaceVariant,
  },
  avatarWrap: {
    position: 'relative',
  },
  activeAvatar: {
    width: 176,
    height: 176,
    borderRadius: radii.pill,
    borderWidth: 4,
    borderColor: colors.surfaceCard,
    backgroundColor: colors.surfaceSecondary,
  },
  onlineDot: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.success,
    borderWidth: 2,
    borderColor: colors.surfaceCard,
  },
  reconnectRing: {
    width: 208,
    height: 208,
    borderRadius: radii.pill,
    borderWidth: 4,
    borderColor: colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reconnectPlaceholder: {
    position: 'absolute',
    bottom: 6,
  },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  connectedText: {
    color: colors.onSurfaceVariant,
  },
  durationText: {
    color: colors.onSurface,
    fontVariant: ['tabular-nums'],
  },
  controlsGrid: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  controlCol: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  controlCircle: {
    width: 64,
    height: 64,
    borderRadius: radii.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlIdle: {
    backgroundColor: colors.surfaceSecondary,
    borderColor: colors.border,
  },
  controlActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primaryDark,
  },
  controlLabel: {
    color: colors.onSurfaceVariant,
  },
  endLabel: {
    color: colors.onSurface,
  },
});
