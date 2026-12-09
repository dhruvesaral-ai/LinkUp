import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { BlockConfirmationSheet } from '../components/chat/BlockConfirmationSheet';
import { ReportCreatorSheet } from '../components/safety/ReportCreatorSheet';
import { ScreenSafeArea } from '../components/ScreenSafeArea';
import { VerifiedBadge } from '../components/VerifiedBadge';
import { VideoSafetyOptionsSheet } from '../components/video/VideoSafetyOptionsSheet';
import {
  AudioOutputSheet,
  type AudioRoute,
} from '../components/voice/AudioOutputSheet';
import { QuickRechargeSheet } from '../components/voice/QuickRechargeSheet';
import { useProfileSettings } from '../context/ProfileSettingsContext';
import { useWallet } from '../context/WalletContext';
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
    peerName,
    creatorId,
    creator: routeCreator,
    initialPhase = 'outgoing',
  } = route.params;
  const creator = routeCreator ?? findMockCreator(creatorId, peerName);
  const { balance, spendCoins, addCoins } = useWallet();
  const { blockCreatorAccount } = useProfileSettings();

  const [phase, setPhase] = useState<'outgoing' | 'active'>(initialPhase);
  const [elapsedSeconds, setElapsedSeconds] = useState(
    initialPhase === 'active' ? 252 : 0,
  );
  const [coinsSpent, setCoinsSpent] = useState(
    initialPhase === 'active' ? creator.rates.voiceCoinsPerMin * 4 : 0,
  );
  const [muted, setMuted] = useState(false);
  const [audioRoute, setAudioRoute] = useState<AudioRoute>('earpiece');
  const [reconnecting, setReconnecting] = useState(false);
  const [audioSheetOpen, setAudioSheetOpen] = useState(false);
  const [rechargeOpen, setRechargeOpen] = useState(false);
  const [safetyOpen, setSafetyOpen] = useState(false);
  const [reportSheetOpen, setReportSheetOpen] = useState(false);
  const [reportDefaultCat, setReportDefaultCat] = useState<
    'Inappropriate behaviour' | 'Harassment or abusive language'
  >('Inappropriate behaviour');
  const [blockOpen, setBlockOpen] = useState(false);

  const rate = creator.rates.voiceCoinsPerMin;
  const remainingMinutes = Math.max(0, Math.floor(balance / Math.max(1, rate)));
  const lowBalance = phase === 'active' && !reconnecting && remainingMinutes <= 1;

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
              outcome: 'insufficient_balance',
              creatorId: creator.id,
              peerName: creator.fullName,
              creator,
              durationLabel: formatDuration(next),
              coinsSpent,
            });
          }
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [
    coinsSpent,
    creator,
    navigation,
    phase,
    rate,
    reconnecting,
    spendCoins,
  ]);

  const handleSimulateConnect = () => {
    if (creator.status === 'on_call') {
      navigation.replace('CallOutcome', {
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
      outcome: 'unanswered',
      creatorId: creator.id,
      peerName: creator.fullName,
      creator,
    });
  };

  const handleEndActive = () => {
    navigation.replace('CallOutcome', {
      outcome: 'summary',
      creatorId: creator.id,
      peerName: creator.fullName,
      creator,
      durationLabel: formatDuration(elapsedSeconds),
      coinsSpent,
    });
  };

  if (phase === 'outgoing') {
    return (
      <ScreenSafeArea
        edges={['top', 'bottom', 'left', 'right']}
        style={styles.outgoingScreen}>
        <View style={styles.outgoingTopRow}>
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
            style={styles.simPill}>
            <Text style={[typography.labelSm, styles.simPillText]}>
              Simulate connect
            </Text>
          </Pressable>
        </View>

        <View style={styles.center}>
          <View style={styles.ringOuter}>
            <View style={styles.ringMiddle}>
              <View style={styles.ringInner}>
                <Image
                  source={{ uri: creator.photos[0] }}
                  style={styles.outgoingAvatar}
                  resizeMode="cover"
                />
              </View>
            </View>
          </View>

          <View style={styles.identity}>
            <View style={styles.nameRow}>
              <Text style={[typography.headlineLg, styles.name]}>
                {creator.fullName}
              </Text>
              {creator.isVerified ? <VerifiedBadge size={22} /> : null}
            </View>
            <Text style={[typography.bodyLg, styles.callingText]}>
              Calling...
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
            ]}>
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
      style={styles.activeScreen}>
      <View style={styles.activeTopGroup}>
        <View style={styles.activeTopRow}>
          <View style={styles.walletGroup}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${balance} coins, tap to top up`}
              onPress={() => setRechargeOpen(true)}
              style={({ pressed }) => [
                styles.walletPill,
                pressed && styles.walletPillPressed,
              ]}>
              <MaterialIcons
                name="monetization-on"
                size={16}
                color={colors.primaryDark}
              />
              <Text style={[typography.labelMd, styles.walletText]}>
                {balance}
              </Text>
              <MaterialIcons
                name="add-circle"
                size={16}
                color={colors.onPrimaryLight}
              />
            </Pressable>

            {reconnecting ? (
              <View style={styles.pausedPill}>
                <Text style={[typography.labelSm, styles.pausedText]}>
                  Billing paused
                </Text>
              </View>
            ) : (
              <Text style={[typography.bodySm, styles.minsLeftText]}>
                {remainingMinutes} min left
              </Text>
            )}
          </View>

          <View style={styles.topRightActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Toggle reconnecting state"
              onPress={() => setReconnecting(prev => !prev)}
              style={styles.iconCircle}>
              <MaterialIcons
                name={reconnecting ? 'wifi' : 'wifi-off'}
                size={18}
                color={colors.onSurfaceVariant}
              />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Report or safety options"
              onPress={() => setSafetyOpen(true)}
              style={styles.iconCircle}>
              <MaterialIcons
                name="shield"
                size={20}
                color={colors.onSurface}
              />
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
              Unstable internet connection. Coin billing is paused while we
              reconnect.
            </Text>
          </View>
        ) : lowBalance ? (
          <View style={styles.lowBalanceBanner}>
            <View style={styles.lowBalanceLeft}>
              <MaterialIcons
                name="schedule"
                size={20}
                color={colors.onPrimaryLight}
              />
              <Text style={[typography.bodySm, styles.lowBalanceText]}>
                Only {Math.max(1, remainingMinutes)} minute of talk time
                remaining.
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Top Up"
              onPress={() => setRechargeOpen(true)}
              style={styles.topUpBtn}>
              <Text style={[typography.labelSm, styles.topUpText]}>Top Up</Text>
            </Pressable>
          </View>
        ) : null}
      </View>

      <View style={styles.center}>
        {reconnecting ? (
          <View style={styles.reconnectRing}>
            <Image
              source={{ uri: creator.photos[0] }}
              style={styles.activeAvatar}
              resizeMode="cover"
            />
            <ActivityIndicator
              size="small"
              color={colors.primaryDark}
              style={styles.reconnectSpinner}
            />
          </View>
        ) : (
          <View style={styles.avatarWrap}>
            <Image
              source={{ uri: creator.photos[0] }}
              style={styles.activeAvatar}
              resizeMode="cover"
            />
            <View style={styles.onlineDot} />
          </View>
        )}

        <View style={styles.identity}>
          <View style={styles.nameRow}>
            <Text style={[typography.headlineLg, styles.name]}>
              {creator.fullName}
            </Text>
            {creator.isVerified ? <VerifiedBadge size={22} /> : null}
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
            ]}>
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
              accessibilityLabel={muted ? 'Unmute microphone' : 'Mute microphone'}
              onPress={() => setMuted(prev => !prev)}
              style={[
                styles.controlCircle,
                muted ? styles.controlActive : styles.controlIdle,
              ]}>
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
                setAudioRoute(prev =>
                  prev === 'speaker' ? 'earpiece' : 'speaker',
                )
              }
              style={[
                styles.controlCircle,
                audioRoute === 'speaker'
                  ? styles.controlActive
                  : styles.controlIdle,
              ]}>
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
              ]}>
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
              ]}>
              <MaterialIcons name="call-end" size={26} color={colors.onError} />
            </Pressable>
            <Text style={[typography.labelSm, styles.endLabel]}>End</Text>
          </View>
        </View>
      )}

      <AudioOutputSheet
        visible={audioSheetOpen}
        selected={audioRoute}
        onSelect={setAudioRoute}
        onDone={() => setAudioSheetOpen(false)}
      />

      <QuickRechargeSheet
        visible={rechargeOpen}
        balance={balance}
        ratePerMin={rate}
        onPurchase={coins => {
          addCoins(coins);
          setRechargeOpen(false);
        }}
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
            relatedSession: `Voice call · ${formatDuration(elapsedSeconds)}`,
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
  outgoingTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  walletGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  walletPill: {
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
  walletPillPressed: {
    backgroundColor: colors.primary,
  },
  walletText: {
    color: colors.onPrimaryLight,
    fontVariant: ['tabular-nums'],
  },
  minsLeftText: {
    color: colors.onSurfaceVariant,
    fontVariant: ['tabular-nums'],
  },
  pausedPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
  },
  pausedText: {
    color: colors.onPrimaryLight,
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
  lowBalanceBanner: {
    borderRadius: radii.xl,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.primaryDark,
    paddingHorizontal: space.md,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  lowBalanceLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  lowBalanceText: {
    flex: 1,
    color: colors.onPrimaryLight,
  },
  topUpBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
  },
  topUpText: {
    color: colors.onPrimary,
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
  reconnectSpinner: {
    position: 'absolute',
    bottom: 6,
    backgroundColor: colors.surfaceCard,
    borderRadius: radii.pill,
    padding: 4,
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
