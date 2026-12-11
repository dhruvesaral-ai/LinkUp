import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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
import { QuickRechargeSheet } from '../components/voice/QuickRechargeSheet';
import { useMinimizedCall } from '../context/MinimizedCallContext';
import { useProfileSettings } from '../context/ProfileSettingsContext';
import { useWallet } from '../context/WalletContext';
import {
  findMockCreator,
  LOCAL_CAMERA_PREVIEW_URI,
} from '../data/mockCreators';
import type { RootStackParamList } from '../navigation/types';
import { colors, radii, space, typography } from '../theme/tokens';
import { formatCallDuration } from '../utils/callFormat';

type Props = NativeStackScreenProps<RootStackParamList, 'VideoCall'>;

function audioRouteIcon(route: AudioRoute): string {
  if (route === 'bluetooth') return 'bluetooth-audio';
  if (route === 'earpiece') return 'phone-in-talk';
  return 'volume-up';
}

/** Full-screen paid video call experience covering outgoing, active, controls-hidden, camera-off, low-balance, reconnecting, safety, recharge, and PiP minimize flows. */
export function VideoCallScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const {
    peerId,
    peerName,
    creatorId,
    creator: routeCreator,
    initialPhase = 'outgoing',
    initialElapsedSeconds,
    initialCoinsSpent,
    initialMicMuted = false,
    initialCameraOff = false,
    initialCreatorCameraOff = false,
    initialFrontCamera = true,
    initialAudioRoute = 'speaker',
  } = route.params;

  const creator =
    routeCreator ?? findMockCreator(creatorId ?? peerId, peerName);
  const { balance, spendCoins } = useWallet();
  const { blockCreatorAccount } = useProfileSettings();
  const { minimizeCall, clearMinimizedCall } = useMinimizedCall();

  const rate = creator.rates.videoCoinsPerMin;
  const [phase, setPhase] = useState<'outgoing' | 'active'>(initialPhase);
  const [elapsedSeconds, setElapsedSeconds] = useState(
    initialElapsedSeconds ?? (initialPhase === 'active' ? 165 : 0),
  );
  const [coinsSpent, setCoinsSpent] = useState(
    initialCoinsSpent ?? (initialPhase === 'active' ? rate * 2 : 0),
  );
  const [micMuted, setMicMuted] = useState(initialMicMuted);
  const [cameraOff, setCameraOff] = useState(initialCameraOff);
  const [creatorCameraOff, setCreatorCameraOff] = useState(
    initialCreatorCameraOff,
  );
  const [frontCamera, setFrontCamera] = useState(initialFrontCamera);
  const [audioRoute, setAudioRoute] = useState<AudioRoute>(initialAudioRoute);
  const [reconnecting, setReconnecting] = useState(false);
  const [controlsHidden, setControlsHidden] = useState(false);

  const [audioSheetOpen, setAudioSheetOpen] = useState(false);
  const [rechargeOpen, setRechargeOpen] = useState(false);
  const [safetyOpen, setSafetyOpen] = useState(false);
  const [reportSheetOpen, setReportSheetOpen] = useState(false);
  const [reportDefaultCat, setReportDefaultCat] = useState<
    'Inappropriate behaviour' | 'Harassment or abusive language'
  >('Inappropriate behaviour');
  const [blockOpen, setBlockOpen] = useState(false);

  const remainingMinutes = Math.max(0, Math.floor(balance / Math.max(1, rate)));
  const lowBalance =
    phase === 'active' && !reconnecting && remainingMinutes <= 1;

  useEffect(() => {
    clearMinimizedCall();
  }, [clearMinimizedCall]);

  useEffect(() => {
    if (phase !== 'active' || reconnecting) return;

    const timer = setInterval(() => {
      setElapsedSeconds(prev => {
        const next = prev + 1;
        if (next % 60 === 0) {
          const charged = spendCoins(rate);
          if (charged) {
            setCoinsSpent(c => c + rate);
          } else {
            navigation.replace('CallOutcome', {
              mode: 'video',
              outcome: 'insufficient_balance',
              creatorId: creator.id,
              peerName: creator.fullName,
              creator,
              durationLabel: formatCallDuration(next),
              coinsSpent,
            });
          }
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [coinsSpent, creator, navigation, phase, rate, reconnecting, spendCoins]);

  const anySheetOpen =
    audioSheetOpen ||
    rechargeOpen ||
    safetyOpen ||
    reportSheetOpen ||
    blockOpen;

  useEffect(() => {
    if (phase !== 'active' || reconnecting || controlsHidden || anySheetOpen) {
      return;
    }
    const hideTimer = setTimeout(() => {
      setControlsHidden(true);
    }, 7000);
    return () => clearTimeout(hideTimer);
  }, [anySheetOpen, controlsHidden, phase, reconnecting]);

  const handleSimulateConnect = () => {
    if (creator.status === 'on_call') {
      navigation.replace('CallOutcome', {
        mode: 'video',
        outcome: 'busy',
        creatorId: creator.id,
        peerName: creator.fullName,
        creator,
      });
      return;
    }
    setPhase('active');
  };

  const handleCancelOutgoing = () => {
    navigation.replace('CallOutcome', {
      mode: 'video',
      outcome: 'unanswered',
      creatorId: creator.id,
      peerName: creator.fullName,
      creator,
    });
  };

  const handleEndActive = useCallback(() => {
    navigation.replace('CallOutcome', {
      mode: 'video',
      outcome: 'summary',
      creatorId: creator.id,
      peerName: creator.fullName,
      creator,
      durationLabel: formatCallDuration(elapsedSeconds),
      coinsSpent,
    });
  }, [coinsSpent, creator, elapsedSeconds, navigation]);

  const handleMinimize = () => {
    minimizeCall({
      callId: `vcall-${creator.id}`,
      creator,
      elapsedSeconds,
      coinsSpent,
      micMuted,
      cameraOff,
      creatorCameraOff,
      frontCamera,
      audioRoute,
    });
    navigation.goBack();
  };

  const renderLocalPreview = (borderedOnCream = false) => (
    <View
      style={[
        styles.localPreviewCard,
        borderedOnCream && styles.localPreviewOnCream,
      ]}
    >
      {cameraOff ? (
        <View style={styles.localOffBox}>
          <MaterialIcons
            name="videocam-off"
            size={22}
            color={colors.onSurfaceVariant}
          />
          <Text style={[typography.labelSm, styles.localOffLabel]}>You</Text>
        </View>
      ) : (
        <Image
          source={{ uri: LOCAL_CAMERA_PREVIEW_URI }}
          style={[styles.localPreviewImg, !frontCamera && styles.mirroredImg]}
          resizeMode="cover"
        />
      )}
    </View>
  );

  if (phase === 'outgoing') {
    return (
      <ScreenSafeArea
        edges={['top', 'bottom', 'left', 'right']}
        style={styles.outgoingScreen}
      >
        <View style={styles.outgoingTopRow}>
          <View style={styles.outgoingPills}>
            <View style={styles.ratePill}>
              <MaterialIcons
                name="monetization-on"
                size={16}
                color={colors.primaryDark}
              />
              <Text style={[typography.labelSm, styles.ratePillText]}>
                {rate} coins/min
              </Text>
            </View>

            <Pressable
              accessibilityRole="button"
              onPress={handleSimulateConnect}
              style={styles.simPill}
            >
              <Text style={[typography.labelSm, styles.simPillText]}>
                Simulate connect
              </Text>
            </Pressable>
          </View>

          {renderLocalPreview(true)}
        </View>

        <View style={styles.outgoingCenter}>
          <View style={styles.ringWrap}>
            <Image
              source={{ uri: creator.photos[0] }}
              style={styles.outgoingAvatar}
              resizeMode="cover"
            />
          </View>
          <View style={styles.outgoingIdentity}>
            <View style={styles.nameRow}>
              <Text style={[typography.headlineLg, styles.outgoingName]}>
                {creator.fullName}
              </Text>
              {creator.isVerified ? <VerifiedBadge size={22} /> : null}
            </View>
            <Text style={[typography.bodyLg, styles.outgoingStatus]}>
              Calling...
            </Text>
          </View>
        </View>

        <View style={styles.outgoingFooter}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cancel video call"
            onPress={handleCancelOutgoing}
            style={({ pressed }) => [
              styles.endLargeBtn,
              pressed && styles.endBtnPressed,
            ]}
          >
            <MaterialIcons name="call-end" size={28} color={colors.onError} />
          </Pressable>
          <Text style={[typography.labelMd, styles.cancelLabel]}>Cancel</Text>
        </View>
      </ScreenSafeArea>
    );
  }

  if (reconnecting) {
    return (
      <View style={styles.darkScreen}>
        <Image
          source={{ uri: creator.photos[0] }}
          style={[styles.remoteVideo, styles.pausedVideo]}
          resizeMode="cover"
        />

        <View
          style={[
            styles.reconnectHeader,
            { paddingTop: Math.max(insets.top, space.md) },
          ]}
        >
          <View style={styles.poorConnPill}>
            <MaterialIcons
              name="signal-cellular-connected-no-internet-0-bar"
              size={16}
              color={colors.error}
            />
            <Text style={[typography.labelSm, styles.poorConnText]}>
              Poor connection
            </Text>
          </View>

          <View style={styles.billingPausedPill}>
            <Text style={[typography.labelSm, styles.billingPausedText]}>
              Billing paused
            </Text>
          </View>
        </View>

        <View style={styles.reconnectCenter}>
          <SkeletonBox
            width={64}
            height={64}
            borderRadius={radii.pill}
            style={styles.reconnectPlaceholder}
          />
          <Text style={[typography.titleLg, styles.reconnectTitle]}>
            Reconnecting video...
          </Text>
          <Text style={[typography.bodyMd, styles.reconnectDesc]}>
            Video is paused due to unstable internet. Coin billing is paused
            until you reconnect.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => setReconnecting(false)}
            style={styles.resumeConnPill}
          >
            <Text style={[typography.labelSm, styles.resumeConnText]}>
              Resume connection
            </Text>
          </Pressable>
        </View>

        <View
          style={[
            styles.reconnectFooter,
            { paddingBottom: Math.max(insets.bottom, space.xl) },
          ]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="End video call"
            onPress={handleEndActive}
            style={({ pressed }) => [
              styles.endLargeBtn,
              pressed && styles.endBtnPressed,
            ]}
          >
            <MaterialIcons name="call-end" size={28} color={colors.onError} />
          </Pressable>
          <Text style={[typography.labelMd, styles.endCallWhiteLabel]}>
            End call
          </Text>
        </View>
      </View>
    );
  }

  const cameraOffStatusText =
    creatorCameraOff && cameraOff
      ? 'Both cameras are turned off'
      : creatorCameraOff
      ? `${creator.firstName} turned off their camera`
      : 'Your camera is turned off';

  return (
    <View
      style={creatorCameraOff ? styles.creamActiveScreen : styles.darkScreen}
    >
      {!creatorCameraOff ? (
        <Image
          source={{ uri: creator.photos[0] }}
          style={styles.remoteVideo}
          resizeMode="cover"
        />
      ) : null}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Toggle video call controls"
        onPress={() => setControlsHidden(prev => !prev)}
        style={styles.tapBackdrop}
      />

      {/* Top Overlay */}
      <View
        pointerEvents="box-none"
        style={[
          styles.activeHeader,
          { paddingTop: Math.max(insets.top, space.md) },
        ]}
      >
        {controlsHidden ? (
          <View style={styles.hiddenTopRow}>
            <View style={styles.darkPill}>
              <Text style={[typography.labelSm, styles.darkPillText]}>
                {formatCallDuration(elapsedSeconds)}
              </Text>
            </View>
            {renderLocalPreview(creatorCameraOff)}
          </View>
        ) : (
          <View style={styles.visibleTopRow}>
            <View style={styles.topLeftGroup}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Connection and camera status"
                onPress={() => setCreatorCameraOff(prev => !prev)}
                style={creatorCameraOff ? styles.creamTopPill : styles.darkPill}
              >
                <Pressable
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel="Simulate poor connection"
                  onPress={() => setReconnecting(true)}
                >
                  <View style={styles.connDot} />
                </Pressable>
                <Text
                  style={[
                    typography.labelMd,
                    creatorCameraOff
                      ? styles.creamTopText
                      : styles.darkPillText,
                  ]}
                >
                  {creator.firstName}
                </Text>
                {creator.isVerified ? <VerifiedBadge size={15} /> : null}
                <Text
                  style={[
                    typography.labelSm,
                    creatorCameraOff
                      ? styles.creamTopText
                      : styles.darkPillText,
                  ]}
                >
                  · {formatCallDuration(elapsedSeconds)}
                </Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Recharge coins"
                onPress={() => setRechargeOpen(true)}
                style={styles.balancePill}
              >
                <MaterialIcons
                  name="monetization-on"
                  size={15}
                  color={colors.primaryDark}
                />
                <Text style={[typography.labelSm, styles.balancePillText]}>
                  {balance} · {remainingMinutes} min left
                </Text>
                <MaterialIcons
                  name="add-circle"
                  size={15}
                  color={colors.onPrimaryLight}
                />
              </Pressable>
            </View>

            <View style={styles.topRightGroup}>
              <View style={styles.utilityRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Minimize video call"
                  onPress={handleMinimize}
                  style={
                    creatorCameraOff
                      ? styles.creamCircleBtn
                      : styles.darkCircleBtn
                  }
                >
                  <MaterialIcons
                    name="picture-in-picture-alt"
                    size={20}
                    color={
                      creatorCameraOff ? colors.onSurface : colors.surfaceCard
                    }
                  />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Safety and report options"
                  onPress={() => setSafetyOpen(true)}
                  style={
                    creatorCameraOff
                      ? styles.creamCircleBtn
                      : styles.darkCircleBtn
                  }
                >
                  <MaterialIcons
                    name="shield"
                    size={20}
                    color={
                      creatorCameraOff ? colors.onSurface : colors.surfaceCard
                    }
                  />
                </Pressable>
              </View>

              {!creatorCameraOff ? renderLocalPreview(false) : null}
            </View>
          </View>
        )}
      </View>

      {/* Camera-Off Center Stage when Creator Camera is Off */}
      {creatorCameraOff ? (
        <View pointerEvents="box-none" style={styles.cameraOffStage}>
          <View style={styles.camStateTabs}>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setCreatorCameraOff(true);
                setCameraOff(false);
              }}
              style={[
                styles.camTab,
                creatorCameraOff && !cameraOff && styles.camTabActive,
              ]}
            >
              <Text
                style={[
                  typography.labelSm,
                  creatorCameraOff && !cameraOff
                    ? styles.camTabTextActive
                    : styles.camTabTextIdle,
                ]}
              >
                Creator off
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setCreatorCameraOff(false);
                setCameraOff(true);
              }}
              style={[
                styles.camTab,
                !creatorCameraOff && cameraOff && styles.camTabActive,
              ]}
            >
              <Text
                style={[
                  typography.labelSm,
                  !creatorCameraOff && cameraOff
                    ? styles.camTabTextActive
                    : styles.camTabTextIdle,
                ]}
              >
                User off
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setCreatorCameraOff(true);
                setCameraOff(true);
              }}
              style={[
                styles.camTab,
                creatorCameraOff && cameraOff && styles.camTabActive,
              ]}
            >
              <Text
                style={[
                  typography.labelSm,
                  creatorCameraOff && cameraOff
                    ? styles.camTabTextActive
                    : styles.camTabTextIdle,
                ]}
              >
                Both off
              </Text>
            </Pressable>
          </View>

          <View style={styles.creatorCamOffCenter}>
            <View style={styles.creatorCamOffAvatarWrap}>
              <Image
                source={{ uri: creator.photos[0] }}
                style={styles.creatorCamOffAvatar}
                resizeMode="cover"
              />
              <View style={styles.creatorCamOffBadge}>
                <MaterialIcons
                  name="videocam-off"
                  size={20}
                  color={colors.onSurface}
                />
              </View>
            </View>
            <Text style={[typography.titleLg, styles.creatorCamOffName]}>
              {creator.fullName}
            </Text>
            <Text style={[typography.bodyMd, styles.creatorCamOffStatus]}>
              {cameraOffStatusText}
            </Text>
            {renderLocalPreview(true)}
          </View>
        </View>
      ) : null}

      {/* Bottom Low-Balance Warning + Floating Call Controls */}
      {!controlsHidden ? (
        <View
          pointerEvents="box-none"
          style={[
            styles.activeFooter,
            { paddingBottom: Math.max(insets.bottom, space.xl) },
          ]}
        >
          {lowBalance ? (
            <View style={styles.lowBalanceBanner}>
              <View style={styles.lowBalanceCopy}>
                <MaterialIcons
                  name="schedule"
                  size={18}
                  color={colors.onPrimaryLight}
                />
                <Text style={[typography.bodySm, styles.lowBalanceText]}>
                  Only 1 minute of video time remaining.
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Top Up"
                onPress={() => setRechargeOpen(true)}
                style={({ pressed }) => [
                  styles.topUpBtn,
                  pressed && styles.topUpBtnPressed,
                ]}
              >
                <Text style={[typography.labelSm, styles.topUpText]}>
                  Top Up
                </Text>
              </Pressable>
            </View>
          ) : null}

          <View
            style={
              creatorCameraOff
                ? styles.controlsCapsuleCream
                : styles.controlsCapsule
            }
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                micMuted ? 'Unmute microphone' : 'Mute microphone'
              }
              onPress={() => setMicMuted(prev => !prev)}
              style={[
                styles.callControlBtn,
                creatorCameraOff && styles.callControlBtnCream,
                micMuted && styles.callControlBtnActive,
              ]}
            >
              <MaterialIcons
                name={micMuted ? 'mic-off' : 'mic'}
                size={22}
                color={
                  micMuted
                    ? colors.onPrimary
                    : creatorCameraOff
                    ? colors.onSurfaceSecondary
                    : colors.onSurface
                }
              />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                cameraOff ? 'Turn camera on' : 'Turn camera off'
              }
              onPress={() => setCameraOff(prev => !prev)}
              style={[
                styles.callControlBtn,
                creatorCameraOff && styles.callControlBtnCream,
                cameraOff && styles.callControlBtnActive,
              ]}
            >
              <MaterialIcons
                name={cameraOff ? 'videocam-off' : 'videocam'}
                size={22}
                color={
                  cameraOff
                    ? colors.onPrimary
                    : creatorCameraOff
                    ? colors.onSurfaceSecondary
                    : colors.onSurface
                }
              />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Switch camera"
              onPress={() => setFrontCamera(prev => !prev)}
              style={[
                styles.callControlBtn,
                creatorCameraOff && styles.callControlBtnCream,
              ]}
            >
              <MaterialIcons
                name="flip-camera-ios"
                size={22}
                color={
                  creatorCameraOff
                    ? colors.onSurfaceSecondary
                    : colors.onSurface
                }
              />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Audio output"
              onPress={() => setAudioSheetOpen(true)}
              style={[
                styles.callControlBtn,
                creatorCameraOff && styles.callControlBtnCream,
              ]}
            >
              <MaterialIcons
                name={audioRouteIcon(audioRoute)}
                size={22}
                color={
                  creatorCameraOff
                    ? colors.onSurfaceSecondary
                    : colors.onSurface
                }
              />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="End video call"
              onPress={handleEndActive}
              style={({ pressed }) => [
                styles.endCallSmallBtn,
                pressed && styles.endBtnPressed,
              ]}
            >
              <MaterialIcons name="call-end" size={22} color={colors.onError} />
            </Pressable>
          </View>
        </View>
      ) : null}

      <AudioOutputSheet
        visible={audioSheetOpen}
        selected={audioRoute}
        onSelect={next => {
          setAudioRoute(next);
          setAudioSheetOpen(false);
        }}
        onDone={() => setAudioSheetOpen(false)}
      />

      <QuickRechargeSheet
        visible={rechargeOpen}
        balance={balance}
        ratePerMin={rate}
        mode="video"
        onViewAllPackages={() => {
          setRechargeOpen(false);
          navigation.navigate('BuyCoins', { returnOrigin: 'call' });
        }}
        onClose={() => setRechargeOpen(false)}
      />

      <VideoSafetyOptionsSheet
        visible={safetyOpen}
        creatorName={creator.fullName}
        creatorAvatarUri={creator.photos[0]}
        callSubtitle={`Video call · ${formatCallDuration(elapsedSeconds)}`}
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
        creatorName={creator.fullName}
        creatorAvatarUri={creator.photos[0]}
        initialCategory={reportDefaultCat}
        onContinue={category => {
          setReportSheetOpen(false);
          navigation.replace('ReportDetails', {
            creatorId: creator.id,
            creatorName: creator.fullName,
            creatorAvatarUri: creator.photos[0],
            category,
            relatedSession: `Video call · ${formatCallDuration(
              elapsedSeconds,
            )}`,
          });
        }}
        onClose={() => setReportSheetOpen(false)}
      />

      <BlockConfirmationSheet
        visible={blockOpen}
        creatorName={creator.fullName}
        creatorAvatarUri={creator.photos[0]}
        onConfirmBlock={() => {
          setBlockOpen(false);
          blockCreatorAccount(creator);
          navigation.popToTop();
        }}
        onCancel={() => setBlockOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  outgoingScreen: {
    backgroundColor: colors.surface,
    paddingHorizontal: space.pageMargin,
    paddingTop: space.md,
    paddingBottom: 48,
    justifyContent: 'space-between',
  },
  outgoingTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  outgoingPills: {
    gap: space.sm,
    alignItems: 'flex-start',
  },
  ratePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  ratePillText: {
    color: colors.onSurface,
    fontVariant: ['tabular-nums'],
  },
  simPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
  },
  simPillText: {
    color: colors.onPrimaryLight,
  },
  outgoingCenter: {
    alignItems: 'center',
    gap: space.md,
  },
  ringWrap: {
    width: 208,
    height: 208,
    borderRadius: 104,
    borderWidth: 2,
    borderColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outgoingAvatar: {
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 4,
    borderColor: colors.surfaceCard,
    backgroundColor: colors.surfaceSecondary,
  },
  outgoingIdentity: {
    alignItems: 'center',
    gap: space.xs,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  outgoingName: {
    color: colors.onSurface,
  },
  outgoingStatus: {
    color: colors.onSurfaceVariant,
  },
  outgoingFooter: {
    alignItems: 'center',
    gap: space.sm,
  },
  endLargeBtn: {
    width: 64,
    height: 64,
    borderRadius: radii.pill,
    backgroundColor: colors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  endBtnPressed: {
    opacity: 0.9,
  },
  cancelLabel: {
    color: colors.onSurfaceVariant,
  },
  darkScreen: {
    flex: 1,
    backgroundColor: colors.onSurface,
    justifyContent: 'space-between',
  },
  creamActiveScreen: {
    flex: 1,
    backgroundColor: colors.surface,
    justifyContent: 'space-between',
  },
  remoteVideo: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  pausedVideo: {
    opacity: 0.35,
  },
  tapBackdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  localPreviewCard: {
    width: 96,
    height: 128,
    borderRadius: radii.lg,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: colors.surfaceCard,
    backgroundColor: colors.surfaceSecondary,
  },
  localPreviewOnCream: {
    borderColor: colors.border,
  },
  localPreviewImg: {
    width: '100%',
    height: '100%',
  },
  mirroredImg: {
    transform: [{ scaleX: -1 }],
  },
  localOffBox: {
    flex: 1,
    backgroundColor: colors.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xs,
    padding: space.sm,
  },
  localOffLabel: {
    color: colors.onSurfaceVariant,
  },
  activeHeader: {
    zIndex: 10,
    paddingHorizontal: space.pageMargin,
  },
  hiddenTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  visibleTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  topLeftGroup: {
    gap: space.sm,
    alignItems: 'flex-start',
  },
  darkPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(37, 37, 37, 0.85)',
  },
  darkPillText: {
    color: colors.surfaceCard,
    fontVariant: ['tabular-nums'],
  },
  creamTopPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  creamTopText: {
    color: colors.onSurface,
    fontVariant: ['tabular-nums'],
  },
  connDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.success,
  },
  balancePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  balancePillText: {
    color: colors.onPrimaryLight,
    fontVariant: ['tabular-nums'],
  },
  topRightGroup: {
    alignItems: 'flex-end',
    gap: space.sm,
  },
  utilityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  darkCircleBtn: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(37, 37, 37, 0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  creamCircleBtn: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraOffStage: {
    zIndex: 10,
    flex: 1,
    paddingHorizontal: space.pageMargin,
    paddingTop: space.sm,
    justifyContent: 'center',
    gap: space.lg,
  },
  camStateTabs: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 4,
  },
  camTab: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: radii.pill,
    alignItems: 'center',
  },
  camTabActive: {
    backgroundColor: colors.primary,
  },
  camTabTextActive: {
    color: colors.onPrimary,
  },
  camTabTextIdle: {
    color: colors.onSurfaceSecondary,
  },
  creatorCamOffCenter: {
    alignItems: 'center',
    gap: space.sm,
  },
  creatorCamOffAvatarWrap: {
    position: 'relative',
  },
  creatorCamOffAvatar: {
    width: 152,
    height: 152,
    borderRadius: 76,
    borderWidth: 4,
    borderColor: colors.surfaceCard,
    backgroundColor: colors.surfaceSecondary,
  },
  creatorCamOffBadge: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  creatorCamOffName: {
    color: colors.onSurface,
    marginTop: space.xs,
  },
  creatorCamOffStatus: {
    color: colors.onSurfaceVariant,
    marginBottom: space.sm,
  },
  activeFooter: {
    zIndex: 10,
    paddingHorizontal: space.md,
    gap: space.sm,
  },
  lowBalanceBanner: {
    borderRadius: radii.xl,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.primaryDark,
    paddingHorizontal: space.md,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  lowBalanceCopy: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  lowBalanceText: {
    color: colors.onPrimaryLight,
    flexShrink: 1,
  },
  topUpBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
  },
  topUpBtnPressed: {
    backgroundColor: colors.primaryDark,
  },
  topUpText: {
    color: colors.onPrimary,
  },
  controlsCapsule: {
    borderRadius: radii.pill,
    backgroundColor: 'rgba(37, 37, 37, 0.85)',
    paddingHorizontal: space.md,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  controlsCapsuleCream: {
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: space.md,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  callControlBtn: {
    width: 48,
    height: 48,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  callControlBtnCream: {
    backgroundColor: colors.surfaceSecondary,
  },
  callControlBtnActive: {
    backgroundColor: colors.primary,
  },
  endCallSmallBtn: {
    width: 48,
    height: 48,
    borderRadius: radii.pill,
    backgroundColor: colors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reconnectHeader: {
    zIndex: 10,
    paddingHorizontal: space.pageMargin,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  poorConnPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
  },
  poorConnText: {
    color: colors.onSurface,
  },
  billingPausedPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
  },
  billingPausedText: {
    color: colors.onPrimaryLight,
  },
  reconnectCenter: {
    zIndex: 10,
    alignItems: 'center',
    paddingHorizontal: space.xl,
    gap: space.sm,
  },
  reconnectPlaceholder: {
    marginBottom: space.xs,
  },
  reconnectTitle: {
    color: colors.surfaceCard,
    textAlign: 'center',
  },
  reconnectDesc: {
    color: colors.surfaceSecondary,
    textAlign: 'center',
  },
  resumeConnPill: {
    marginTop: space.sm,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
  },
  resumeConnText: {
    color: colors.onPrimaryLight,
  },
  reconnectFooter: {
    zIndex: 10,
    alignItems: 'center',
    gap: space.sm,
  },
  endCallWhiteLabel: {
    color: colors.surfaceCard,
  },
});
