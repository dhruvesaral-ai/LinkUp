import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useRef, useState } from 'react';
import {
  AppState,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { PERMISSIONS, request, RESULTS } from 'react-native-permissions';
import { IconCircleButton } from '../components/IconCircleButton';
import { ScreenSafeArea } from '../components/ScreenSafeArea';
import { SoftButton } from '../components/SoftButton';
import { useProfileContext } from '../context/ProfileContext';
import type { OnboardingStackParamList } from '../navigation/onboardingTypes';
import type { RootStackParamList } from '../navigation/types';
import { accountService, type CreatorMedia } from '../services/account.service';
import { colors, radii, space, typography } from '../theme/tokens';
import { pickProfilePhoto } from '../utils/profileMedia';

type RecordStop = () => Promise<string>;

export function CreatorOnboardingMediaScreen({
  navigation,
}: NativeStackScreenProps<OnboardingStackParamList, 'CreatorMedia'>) {
  const { finishOnboarding } = useProfileContext();
  return (
    <CreatorMediaForm
      onBack={() => navigation.goBack()}
      onDone={finishOnboarding}
    />
  );
}

export function CreatorMediaScreen({
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'CreatorMedia'>) {
  const { refresh } = useProfileContext();
  return (
    <CreatorMediaForm
      onBack={() => navigation.goBack()}
      onDone={async () => {
        await refresh({ soft: true });
        navigation.goBack();
      }}
    />
  );
}

function CreatorMediaForm({
  onBack,
  onDone,
}: {
  onBack: () => void;
  onDone: () => Promise<void>;
}) {
  const [media, setMedia] = useState<CreatorMedia>();
  const [busy, setBusy] = useState(false);
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState('');
  const mounted = useRef(false);
  const pending = useRef(false);
  const stopRecorder = useRef<RecordStop | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  function takeRecorder() {
    const stop = stopRecorder.current;
    stopRecorder.current = null;
    clearTimeout(timer.current);
    return stop;
  }

  useEffect(() => {
    mounted.current = true;
    void accountService
      .creatorMedia()
      .then(result => {
        if (mounted.current) setMedia(result.media);
      })
      .catch(() => {
        if (mounted.current) setError('Could not load your creator media.');
      });
    const state = AppState.addEventListener('change', next => {
      if (next === 'active') return;
      const stop = takeRecorder();
      if (stop) {
        setRecording(false);
        void stop().catch(() => {});
      }
    });
    return () => {
      mounted.current = false;
      const stop = takeRecorder();
      if (stop) void stop().catch(() => {});
      state.remove();
    };
  }, []);

  async function run(action: () => Promise<void>) {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (cause) {
      if (mounted.current)
        setError(cause instanceof Error ? cause.message : 'Try again shortly.');
    } finally {
      pending.current = false;
      if (mounted.current) setBusy(false);
    }
  }

  const addPhoto = () =>
    run(async () => {
      const uri = await pickProfilePhoto();
      if (!uri || !mounted.current) return;
      const result = await accountService.uploadCreatorMedia('photos', uri);
      if (mounted.current) setMedia(result.media);
    });

  const saveRecording = () =>
    run(async () => {
      const stop = takeRecorder();
      if (!stop) return;
      setRecording(false);
      const recordingUri = await stop();
      if (!recordingUri || !mounted.current) return;
      const uri = recordingUri.startsWith('/')
        ? `file://${recordingUri}`
        : recordingUri;
      const result = await accountService.uploadCreatorMedia('voice', uri);
      if (mounted.current) setMedia(result.media);
    });

  const startRecording = () =>
    run(async () => {
      const microphone =
        Platform.OS === 'ios'
          ? PERMISSIONS.IOS.MICROPHONE
          : PERMISSIONS.ANDROID.RECORD_AUDIO;
      if ((await request(microphone)) !== RESULTS.GRANTED)
        throw new Error('Allow microphone access to record your voice intro.');
      if (!mounted.current) return;
      const {
        default: sound,
        AudioEncoderAndroidType,
        OutputFormatAndroidType,
      } = await import('react-native-nitro-sound');
      if (!mounted.current) return;
      await sound.startRecorder(undefined, {
        AudioEncoderAndroid: AudioEncoderAndroidType.AAC,
        OutputFormatAndroid: OutputFormatAndroidType.MPEG_4,
        AVFormatIDKeyIOS: 'aac',
      });
      if (!mounted.current || AppState.currentState !== 'active') {
        await sound.stopRecorder();
        return;
      }
      stopRecorder.current = () => sound.stopRecorder();
      setRecording(true);
      timer.current = setTimeout(() => void saveRecording(), 30_000);
    });

  const ready = Boolean(
    media && media.photoUrls.length >= 2 && media.voiceSampleUrl,
  );

  return (
    <ScreenSafeArea
      style={styles.screen}
      edges={['top', 'bottom', 'left', 'right']}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <IconCircleButton
          icon="arrow-left"
          accessibilityLabel="Back"
          onPress={onBack}
        />
        <Text style={[typography.headlineLg, styles.text]}>
          Creator profile media
        </Text>
        <Text style={[typography.bodyMd, styles.text]}>
          Add at least two photos and one voice intro to go live.
        </Text>
        <View style={styles.photos}>
          {media?.photoUrls.map(uri => (
            <Image key={uri} source={{ uri }} style={styles.photo} />
          ))}
        </View>
        <SoftButton
          label="Add photo"
          disabled={!media || busy || recording || media.photoUrls.length >= 5}
          onPress={() => void addPhoto()}
        />
        {!!media?.voiceSampleUrl && (
          <Text style={[typography.bodyMd, styles.text]}>
            Voice intro saved
          </Text>
        )}
        <SoftButton
          label={
            recording
              ? 'Stop and save recording'
              : media?.voiceSampleUrl
              ? 'Record a new voice intro'
              : 'Record voice intro'
          }
          disabled={!media || busy}
          onPress={() => void (recording ? saveRecording() : startRecording())}
        />
        {recording && (
          <Text
            accessibilityLiveRegion="polite"
            style={[typography.bodySm, styles.text]}
          >
            Recording up to 30 seconds.
          </Text>
        )}
        {busy && (
          <Text
            accessibilityRole="progressbar"
            style={[typography.bodySm, styles.text]}
          >
            Please wait…
          </Text>
        )}
        {!!error && (
          <Text
            accessibilityRole="alert"
            style={[typography.bodySm, styles.error]}
          >
            {error}
          </Text>
        )}
        <SoftButton
          label="Done"
          variant="primary"
          disabled={!ready || busy || recording}
          onPress={() => void run(onDone)}
        />
      </ScrollView>
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.surface },
  content: { padding: space.pageMargin, gap: space.md },
  text: { color: colors.onSurface },
  error: { color: colors.error },
  photos: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  photo: { width: 88, height: 110, borderRadius: radii.lg },
});
