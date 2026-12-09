import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { VerifiedBadge } from '../../components/VerifiedBadge';
import { useWallet } from '../../context/WalletContext';
import { findMockCreator, LOCAL_CAMERA_PREVIEW_URI } from '../../data/mockCreators';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'PreCallCameraPreview'>;

/** Full-screen pre-call camera preview for checking framing, audio, and rate before dialing. */
export function PreCallCameraPreviewScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const { creatorId, peerName, creator: routeCreator } = route.params;
  const creator = routeCreator ?? findMockCreator(creatorId, peerName);
  const { balance } = useWallet();

  const [micMuted, setMicMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  const [frontCamera, setFrontCamera] = useState(true);

  const rate = creator.rates.videoCoinsPerMin;
  const availableMins = Math.max(0, Math.floor(balance / Math.max(1, rate)));

  const startCall = () => {
    navigation.replace('VideoCall', {
      peerId: creator.id,
      peerName: creator.fullName,
      creatorId: creator.id,
      creator,
      initialPhase: 'outgoing',
      initialMicMuted: micMuted,
      initialCameraOff: cameraOff,
      initialFrontCamera: frontCamera,
    });
  };

  return (
    <View style={styles.screen}>
      {cameraOff ? (
        <View style={styles.cameraOffCanvas}>
          <View style={styles.cameraOffBadge}>
            <MaterialIcons
              name="videocam-off"
              size={34}
              color={colors.onSurfaceVariant}
            />
          </View>
          <Text style={[typography.titleMd, styles.cameraOffTitle]}>
            Camera is turned off
          </Text>
          <Text style={[typography.bodyMd, styles.cameraOffSub]}>
            {creator.firstName} won&apos;t see your video until you turn it on.
          </Text>
        </View>
      ) : (
        <Image
          source={{ uri: LOCAL_CAMERA_PREVIEW_URI }}
          style={[styles.previewFeed, !frontCamera && styles.mirroredPreview]}
          resizeMode="cover"
        />
      )}

      <View
        style={[
          styles.topBar,
          { paddingTop: Math.max(insets.top, space.md) },
        ]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={() => navigation.goBack()}
          style={({ pressed }) => [
            styles.circleControl,
            pressed && styles.circleControlPressed,
          ]}>
          <MaterialIcons name="arrow-back" size={20} color={colors.onSurface} />
        </Pressable>

        <View style={styles.targetPill}>
          <Image
            source={{ uri: creator.photos[0] }}
            style={styles.targetAvatar}
            resizeMode="cover"
          />
          <Text numberOfLines={1} style={[typography.labelMd, styles.targetName]}>
            {creator.fullName}
          </Text>
          {creator.isVerified ? <VerifiedBadge size={15} /> : null}
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Switch camera"
          onPress={() => setFrontCamera(prev => !prev)}
          style={({ pressed }) => [
            styles.circleControl,
            pressed && styles.circleControlPressed,
          ]}>
          <MaterialIcons
            name="flip-camera-ios"
            size={20}
            color={colors.onSurface}
          />
        </Pressable>
      </View>

      <View
        style={[
          styles.bottomBar,
          { paddingBottom: Math.max(insets.bottom, space.xl) },
        ]}>
        <View style={styles.ratePill}>
          <MaterialIcons
            name="monetization-on"
            size={16}
            color={colors.primaryDark}
          />
          <Text style={[typography.labelSm, styles.rateText]}>
            {rate} coins/min · {availableMins} min available
          </Text>
        </View>

        <View style={styles.togglesRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: micMuted }}
            accessibilityLabel={
              micMuted ? 'Unmute microphone' : 'Mute microphone'
            }
            onPress={() => setMicMuted(prev => !prev)}
            style={[styles.toggleBtn, micMuted && styles.toggleBtnActive]}>
            <MaterialIcons
              name={micMuted ? 'mic-off' : 'mic'}
              size={24}
              color={micMuted ? colors.onPrimary : colors.onSurface}
            />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: cameraOff }}
            accessibilityLabel={
              cameraOff ? 'Turn camera on' : 'Turn camera off'
            }
            onPress={() => setCameraOff(prev => !prev)}
            style={[styles.toggleBtn, cameraOff && styles.toggleBtnActive]}>
            <MaterialIcons
              name={cameraOff ? 'videocam-off' : 'videocam'}
              size={24}
              color={cameraOff ? colors.onPrimary : colors.onSurface}
            />
          </Pressable>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Start Video Call"
          onPress={startCall}
          style={({ pressed }) => [
            styles.startBtn,
            pressed && styles.startBtnPressed,
          ]}>
          <MaterialIcons name="videocam" size={20} color={colors.onPrimary} />
          <Text style={[typography.labelLg, styles.startText]}>
            Start Video Call
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.onSurface,
    justifyContent: 'space-between',
  },
  previewFeed: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  mirroredPreview: {
    transform: [{ scaleX: -1 }],
  },
  cameraOffCanvas: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.xl,
    gap: space.sm,
  },
  cameraOffBadge: {
    width: 80,
    height: 80,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.xs,
  },
  cameraOffTitle: {
    color: colors.onSurface,
    textAlign: 'center',
  },
  cameraOffSub: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  topBar: {
    paddingHorizontal: space.pageMargin,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  circleControl: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleControlPressed: {
    backgroundColor: colors.surfaceSecondary,
  },
  targetPill: {
    maxWidth: '64%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  targetAvatar: {
    width: 24,
    height: 24,
    borderRadius: radii.pill,
  },
  targetName: {
    color: colors.onSurface,
    flexShrink: 1,
  },
  bottomBar: {
    paddingHorizontal: space.pageMargin,
    gap: space.md,
  },
  ratePill: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rateText: {
    color: colors.onSurface,
    fontVariant: ['tabular-nums'],
  },
  togglesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.md,
  },
  toggleBtn: {
    width: 56,
    height: 56,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleBtnActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primaryDark,
  },
  startBtn: {
    width: '100%',
    minHeight: 52,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    paddingHorizontal: space.lg,
    paddingVertical: 12,
  },
  startBtnPressed: {
    backgroundColor: colors.primaryDark,
  },
  startText: {
    color: colors.onPrimary,
  },
});
