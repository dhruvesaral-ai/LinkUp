import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import {
  ChannelProfileType,
  ClientRoleType,
  createAgoraRtcEngine,
  type IRtcEngine,
} from 'react-native-agora';
import { PERMISSIONS, request, RESULTS } from 'react-native-permissions';
import { voiceCallService, type Call } from '../services/voice-call.service';
import { AvatarBubble } from '../components/AvatarBubble';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenSafeArea } from '../components/ScreenSafeArea';
import { useProfileContext } from '../context/ProfileContext';
import type { RootStackParamList } from '../navigation/types';
import { colors, space, type } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'VoiceCall'>;

export function VoiceCallScreen(props: Props) {
  return <VoiceCall key={props.route.params.callId} {...props} />;
}

function VoiceCall({ navigation, route }: Props) {
  const { callId, peerName } = route.params;
  const { account } = useProfileContext();
  const [call, setCall] = useState<Call>();
  const [error, setError] = useState<string>();
  const [audio, setAudio] = useState('Connecting audio…');
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(false);
  const [working, setWorking] = useState(false);
  const engine = useRef<IRtcEngine | null>(null);
  const lastCall = useRef<Call | undefined>(undefined);
  const actionVersion = useRef(0);
  const outgoing = call?.callerId === account?.id;
  const expired = !!call && Date.parse(call.expiresAt) <= Date.now();
  const accepted = call?.status === 'ACCEPTED' && !expired;
  const ringing = call?.status === 'RINGING' && !expired;

  useEffect(() => {
    let active = true;
    let busy = false;
    const poll = async () => {
      if (busy) return;
      busy = true;
      const version = actionVersion.current;
      try {
        const result = await voiceCallService.getCall(callId);
        if (active && version === actionVersion.current) {
          lastCall.current = result.call;
          setCall(result.call);
        }
      } catch (cause) {
        if (active)
          setError(
            cause instanceof Error ? cause.message : 'Could not load the call.',
          );
      } finally {
        busy = false;
      }
    };
    void poll();
    const timer = setInterval(() => {
      void poll();
    }, 1800);
    return () => {
      active = false;
      clearInterval(timer);
      const current = lastCall.current;
      if (
        current?.status === 'ACCEPTED' ||
        (current?.status === 'RINGING' && current.callerId === account?.id)
      ) {
        void voiceCallService.updateCall(callId, 'end').catch(() => {});
      }
    };
  }, [account?.id, callId]);

  useEffect(() => {
    if (!accepted) return;
    let active = true;
    let rtc: IRtcEngine | undefined;
    let handler: Parameters<IRtcEngine['registerEventHandler']>[0] | undefined;
    let renewing = false;
    const renew = async () => {
      if (renewing) return;
      renewing = true;
      try {
        const { token } = await voiceCallService.getToken(callId);
        if (active && rtc && rtc.renewToken(token) < 0)
          throw new Error('Could not renew call audio.');
      } catch (cause) {
        if (active)
          setError(
            cause instanceof Error
              ? cause.message
              : 'Could not renew call audio.',
          );
      } finally {
        renewing = false;
      }
    };
    const join = async () => {
      try {
        const permission =
          Platform.OS === 'ios'
            ? PERMISSIONS.IOS.MICROPHONE
            : PERMISSIONS.ANDROID.RECORD_AUDIO;
        if ((await request(permission)) !== RESULTS.GRANTED)
          throw new Error('Enable microphone access to join the call.');
        if (!active) return;
        const { appId, channel, token, uid } = await voiceCallService.getToken(callId);
        if (!active) return;
        rtc = createAgoraRtcEngine();
        engine.current = rtc;
        const profile = ChannelProfileType.ChannelProfileCommunication;
        if (rtc.initialize({ appId, channelProfile: profile }) < 0)
          throw new Error('Could not initialize Agora.');
        handler = {
          onJoinChannelSuccess: () => {
            if (active) setAudio('Waiting for the other person…');
          },
          onUserJoined: () => {
            if (active) setAudio('Connected');
          },
          onUserOffline: () => {
            if (active) setAudio('The other person left the audio channel.');
          },
          onTokenPrivilegeWillExpire: () => {
            void renew();
          },
          onRequestToken: () => {
            void renew();
          },
        };
        rtc.registerEventHandler(handler);
        rtc.disableVideo();
        rtc.enableAudio();
        if (
          rtc.joinChannel(token, channel, uid, {
            channelProfile: profile,
            clientRoleType: ClientRoleType.ClientRoleBroadcaster,
            autoSubscribeAudio: true,
            autoSubscribeVideo: false,
            publishMicrophoneTrack: true,
            publishCameraTrack: false,
          }) < 0
        )
          throw new Error('Could not join the Agora channel.');
      } catch (cause) {
        if (active)
          setError(
            cause instanceof Error
              ? cause.message
              : 'Could not connect call audio.',
          );
      }
    };
    void join();
    return () => {
      active = false;
      if (handler) rtc?.unregisterEventHandler(handler);
      rtc?.leaveChannel();
      rtc?.release();
      engine.current = null;
    };
  }, [accepted, callId]);

  const action = async (next: 'accept' | 'decline' | 'end') => {
    actionVersion.current++;
    setWorking(true);
    setError(undefined);
    try {
      const result = await voiceCallService.updateCall(callId, next);
      actionVersion.current++;
      lastCall.current = result.call;
      setCall(result.call);
      if (next !== 'accept') navigation.goBack();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'Could not update the call.',
      );
    } finally {
      setWorking(false);
    }
  };

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}
    >
      <Text style={styles.status}>
        {ringing
          ? outgoing
            ? 'Ringing…'
            : 'Incoming voice call'
          : accepted
          ? audio
          : call
          ? expired
            ? 'Call expired'
            : 'Call finished'
          : 'Loading call…'}
      </Text>
      <AvatarBubble name={peerName} size={120} />
      <Text style={styles.name}>{peerName}</Text>
      {error ? (
        <Text accessibilityRole="alert" style={styles.status}>
          {error}
        </Text>
      ) : null}
      <View style={styles.controls}>
        {ringing && !outgoing ? (
          <>
            <PrimaryButton
              label="Accept"
              loading={working}
              onPress={() => {
                void action('accept');
              }}
            />
            <PrimaryButton
              label="Decline"
              disabled={working}
              onPress={() => {
                void action('decline');
              }}
            />
          </>
        ) : null}
        {accepted ? (
          <View style={styles.audioControls}>
            <PrimaryButton
              label={muted ? 'Unmute' : 'Mute'}
              onPress={() => {
                if (engine.current?.muteLocalAudioStream(!muted) === 0)
                  setMuted(!muted);
              }}
            />
            <PrimaryButton
              label={speaker ? 'Speaker off' : 'Speaker on'}
              onPress={() => {
                if (engine.current?.setEnableSpeakerphone(!speaker) === 0)
                  setSpeaker(!speaker);
              }}
            />
          </View>
        ) : null}
        {accepted || (ringing && outgoing) ? (
          <PrimaryButton
            label="End call"
            loading={working}
            onPress={() => {
              void action('end');
            }}
          />
        ) : !ringing ? (
          <PrimaryButton label="Close" onPress={navigation.goBack} />
        ) : null}
      </View>
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.ink,
    padding: space.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.lg,
  },
  status: {
    fontFamily: type.body,
    fontSize: 15,
    color: colors.accent2,
    textAlign: 'center',
  },
  name: { fontFamily: type.display, fontSize: 26, color: colors.paper3 },
  controls: { width: '100%', gap: space.sm },
  audioControls: {
    flexDirection: 'row',
    gap: space.sm,
    justifyContent: 'center',
  },
});
