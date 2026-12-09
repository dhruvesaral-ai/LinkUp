import React, { useEffect } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useMinimizedCall } from '../../context/MinimizedCallContext';
import { navigationRef } from '../../navigation/navigationRef';
import { colors, radii, space, typography } from '../../theme/tokens';
import { formatCallDuration } from '../../utils/callFormat';

/** Floating rounded Picture-in-Picture video window rendered over Discover and Chat screens. */
export function MinimizedVideoCallOverlay() {
  const insets = useSafeAreaInsets();
  const {
    minimizedCall,
    exhaustedCall,
    clearMinimizedCall,
    consumeExhaustedCall,
  } = useMinimizedCall();

  useEffect(() => {
    if (!exhaustedCall || !navigationRef.isReady()) return;
    consumeExhaustedCall();
    navigationRef.navigate('CallOutcome', {
      mode: 'video',
      outcome: 'insufficient_balance',
      creatorId: exhaustedCall.creator.id,
      peerName: exhaustedCall.creator.fullName,
      creator: exhaustedCall.creator,
      durationLabel: formatCallDuration(exhaustedCall.elapsedSeconds),
      coinsSpent: exhaustedCall.coinsSpent,
    });
  }, [consumeExhaustedCall, exhaustedCall]);

  if (!minimizedCall) return null;

  const expandToFullScreen = () => {
    const snapshot = minimizedCall;
    clearMinimizedCall();
    if (!navigationRef.isReady()) return;
    navigationRef.navigate('VideoCall', {
      peerId: snapshot.creator.id,
      peerName: snapshot.creator.fullName,
      creatorId: snapshot.creator.id,
      creator: snapshot.creator,
      initialPhase: 'active',
      initialElapsedSeconds: snapshot.elapsedSeconds,
      initialCoinsSpent: snapshot.coinsSpent,
      initialMicMuted: snapshot.micMuted,
      initialCameraOff: snapshot.cameraOff,
      initialCreatorCameraOff: snapshot.creatorCameraOff,
      initialFrontCamera: snapshot.frontCamera,
      initialAudioRoute: snapshot.audioRoute,
    });
  };

  const endFromPip = () => {
    const snapshot = minimizedCall;
    clearMinimizedCall();
    if (!navigationRef.isReady()) return;
    navigationRef.navigate('CallOutcome', {
      mode: 'video',
      outcome: 'summary',
      creatorId: snapshot.creator.id,
      peerName: snapshot.creator.fullName,
      creator: snapshot.creator,
      durationLabel: formatCallDuration(snapshot.elapsedSeconds),
      coinsSpent: snapshot.coinsSpent,
    });
  };

  return (
    <View
      pointerEvents="box-none"
      style={[styles.container, { bottom: Math.max(insets.bottom, 12) + 84 }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Minimized video call with ${minimizedCall.creator.firstName}`}
        onPress={expandToFullScreen}
        style={styles.card}>
        <Image
          source={{ uri: minimizedCall.creator.photos[0] }}
          style={[
            styles.preview,
            minimizedCall.creatorCameraOff && styles.previewDimmed,
          ]}
          resizeMode="cover"
        />

        {minimizedCall.creatorCameraOff ? (
          <View style={styles.camOffCenter}>
            <MaterialIcons
              name="videocam-off"
              size={22}
              color={colors.surfaceCard}
            />
          </View>
        ) : null}

        <View style={styles.durationPill}>
          <Text style={[typography.labelSm, styles.durationText]}>
            {formatCallDuration(minimizedCall.elapsedSeconds)}
          </Text>
        </View>

        <View style={styles.controlsRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Expand video call"
            onPress={expandToFullScreen}
            style={({ pressed }) => [
              styles.expandBtn,
              pressed && styles.expandBtnPressed,
            ]}>
            <MaterialIcons
              name="open-in-full"
              size={18}
              color={colors.onSurface}
            />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="End video call"
            onPress={endFromPip}
            style={({ pressed }) => [
              styles.endBtn,
              pressed && styles.endBtnPressed,
            ]}>
            <MaterialIcons
              name="call-end"
              size={18}
              color={colors.onError}
            />
          </Pressable>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: space.pageMargin,
    zIndex: 50,
  },
  card: {
    width: 140,
    aspectRatio: 3 / 4,
    borderRadius: radii.xl,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: colors.surfaceCard,
    backgroundColor: colors.onSurface,
  },
  preview: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  previewDimmed: {
    opacity: 0.4,
  },
  camOffCenter: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  durationPill: {
    position: 'absolute',
    top: space.sm,
    left: space.sm,
    paddingHorizontal: space.sm,
    paddingVertical: 2,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(37, 37, 37, 0.85)',
  },
  durationText: {
    color: colors.surfaceCard,
    fontVariant: ['tabular-nums'],
  },
  controlsRow: {
    position: 'absolute',
    bottom: space.sm,
    left: space.sm,
    right: space.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  expandBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  expandBtnPressed: {
    backgroundColor: colors.surfaceSecondary,
  },
  endBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.pill,
    backgroundColor: colors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  endBtnPressed: {
    opacity: 0.88,
  },
});
