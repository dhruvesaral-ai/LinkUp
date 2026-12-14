import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Video from 'react-native-video';
import { IconCircleButton } from '../components/IconCircleButton';
import { ScreenSafeArea } from '../components/ScreenSafeArea';
import { SkeletonBox } from '../components/system/SkeletonBox';
import { SoftButton } from '../components/SoftButton';
import { StatusPill } from '../components/StatusPill';
import { VerifiedBadge } from '../components/VerifiedBadge';
import { BlockConfirmationSheet } from '../components/chat/BlockConfirmationSheet';
import { InsufficientCoinsSheet } from '../components/chat/InsufficientCoinsSheet';
import { CreatorAvailabilityReminderSheet } from '../components/notifications/CreatorAvailabilityReminderSheet';
import { CreatorVerificationSheet } from '../components/safety/CreatorVerificationSheet';
import { ReportCreatorSheet } from '../components/safety/ReportCreatorSheet';
import { SystemStateView } from '../components/system/SystemStateView';
import { VideoCallConfirmationSheet } from '../components/video/VideoCallConfirmationSheet';
import { VoiceCallConfirmationSheet } from '../components/voice/VoiceCallConfirmationSheet';
import { useCallsNotifications } from '../context/CallsNotificationsContext';
import { useProfileSettings } from '../context/ProfileSettingsContext';
import { useToast } from '../context/ToastContext';
import { useWallet } from '../context/WalletContext';
import { findMockCreator } from '../data/mockCreators';
import {
  applyPlatformRates,
  usePublishedPlan,
} from '../hooks/usePricingCatalog';
import type { CallMediaMode, RootStackParamList } from '../navigation/types';
import { colors, radii, space, typography } from '../theme/tokens';
import { launchVideoCallFlow } from '../utils/videoCallLaunch';
import { launchVoiceCallFlow } from '../utils/voiceCallLaunch';
import { toCreatorProfile } from '../utils/discoveryCreator';

type Props = NativeStackScreenProps<RootStackParamList, 'CreatorProfile'>;

const WAVEFORM_HEIGHTS = [8, 16, 12, 20, 12, 16, 8, 16, 12, 20, 8, 16, 12, 8];

export function CreatorProfileScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const { balance } = useWallet();
  const { isReminderEnabled, setCreatorReminder } = useCallsNotifications();
  const { isFavourite, toggleFavourite, blockCreatorAccount, blockedAccounts } =
    useProfileSettings();
  const { showToast } = useToast();
  const {
    data: plan,
    failed: ratesFailed,
    retry: retryRates,
  } = usePublishedPlan();
  const live = route.params.discoveryCreator;
  const creator = applyPlatformRates(
    live
      ? toCreatorProfile(live)
      : route.params.creator ?? findMockCreator(route.params.creatorId),
    plan,
  );
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [voicePlayback, setVoicePlayback] = useState<
    'idle' | 'loading' | 'playing' | 'paused'
  >('idle');
  const voiceSampleUrl = live?.voiceSampleUrl;
  const voiceSource = useMemo(
    () => (voiceSampleUrl ? { uri: voiceSampleUrl } : undefined),
    [voiceSampleUrl],
  );
  const isPlayingVoice = live
    ? voicePlayback === 'loading' || voicePlayback === 'playing'
    : isPlayingPreview;
  const [voiceStep, setVoiceStep] = useState(6);
  const [voiceConfirmOpen, setVoiceConfirmOpen] = useState(false);
  const [videoConfirmOpen, setVideoConfirmOpen] = useState(false);
  const [reminderOpen, setReminderOpen] = useState(
    !live && creator.status === 'offline',
  );
  const [insufficientContext, setInsufficientContext] = useState<
    'voice' | 'video' | null
  >(null);
  const [reportSheetOpen, setReportSheetOpen] = useState(false);
  const [blockSheetOpen, setBlockSheetOpen] = useState(false);
  const [verifySheetOpen, setVerifySheetOpen] = useState(false);

  const reminderEnabled = isReminderEnabled(creator.id);
  const savedFavourite = isFavourite(creator.id);
  const creatorUnavailable = blockedAccounts.some(
    entry => entry.creatorId === creator.id,
  );

  const startVoiceCall = () => {
    setVoiceConfirmOpen(false);
    if (!plan) return;
    if (balance < creator.rates.voiceCoinsPerMin) {
      setInsufficientContext('voice');
      return;
    }
    void launchVoiceCallFlow(navigation, creator).catch(() =>
      Alert.alert('Couldn’t start the voice call', 'Please try again.'),
    );
  };

  const startVideoCall = () => {
    setVideoConfirmOpen(false);
    if (!plan) return;
    if (balance < creator.rates.videoCoinsPerMin) {
      setInsufficientContext('video');
      return;
    }
    void launchVideoCallFlow(navigation, creator).catch(() =>
      Alert.alert('Couldn’t start the video call', 'Please try again.'),
    );
  };

  function openCallConfirmation(mode: CallMediaMode) {
    if (creator.status === 'offline') {
      setReminderOpen(true);
    } else if (ratesFailed) {
      retryRates();
      Alert.alert('Couldn’t load call rates', 'Please try again in a moment.');
    } else if (plan === null) {
      Alert.alert('Calling unavailable', 'Rates haven’t been published yet.');
    } else if (plan) {
      if (mode === 'video') setVideoConfirmOpen(true);
      else setVoiceConfirmOpen(true);
    }
  }

  useFocusEffect(
    useCallback(
      () => () => {
        setVoicePlayback('idle');
        setIsPlayingPreview(false);
      },
      [voiceSampleUrl],
    ),
  );

  useEffect(() => {
    if (!isPlayingPreview) return;
    const timer = setInterval(() => {
      setVoiceStep(current => (current + 1) % WAVEFORM_HEIGHTS.length);
    }, 350);
    return () => clearInterval(timer);
  }, [isPlayingPreview]);

  const openChat = () => {
    if (live) {
      navigation.navigate('ChatThread', {
        peerId: live.id,
        peerName: creator.fullName,
        peerAvatarUri: live.avatarUrl ?? undefined,
        peerVerified: live.isVerified,
        peerStatus: creator.status,
        peerIsCreator: true,
      });
      return;
    }
    navigation.navigate('ChatThread', {
      chatId: `chat-${creator.id}`,
      peerId: creator.id,
      peerName: creator.fullName,
      peerAvatarUri: creator.photos[0],
      peerVerified: creator.isVerified,
      peerStatus: creator.status,
      creatorId: creator.id,
      peerIsCreator: true,
    });
  };

  const mainPhoto = creator.photos[selectedPhotoIndex] ?? creator.photos[0];

  if (creatorUnavailable) {
    return (
      <SystemStateView
        kind="profile_unavailable"
        onBack={() => navigation.goBack()}
        onPrimary={() => navigation.navigate('Main')}
      />
    );
  }

  return (
    <ScreenSafeArea edges={['top', 'left', 'right']} style={styles.screen}>
      <View style={styles.header}>
        <IconCircleButton
          icon="arrow-left"
          accessibilityLabel="Back to Discover"
          onPress={() => navigation.goBack()}
        />
        <Text style={[typography.labelLg, styles.headerTitle]}>
          Creator Profile
        </Text>
        <View style={styles.headerActionsRight}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              savedFavourite ? 'Remove from favourites' : 'Save to favourites'
            }
            onPress={() => {
              const nextSaved = !savedFavourite;
              toggleFavourite(creator.id);
              showToast({
                variant: nextSaved ? 'favourite_added' : 'favourite_removed',
                message: nextSaved
                  ? `${creator.fullName} added to favourites`
                  : 'Removed from favourites',
                onAction: () => {
                  if (nextSaved) {
                    navigation.navigate('FavouriteCreators');
                  } else {
                    toggleFavourite(creator.id);
                  }
                },
              });
            }}
            style={[
              styles.heartHeaderBtn,
              savedFavourite && styles.heartHeaderBtnActive,
            ]}
          >
            <MaterialIcons
              name={savedFavourite ? 'favorite' : 'favorite-border'}
              size={20}
              color={savedFavourite ? colors.onPrimaryLight : colors.onSurface}
            />
          </Pressable>
          <View style={styles.menuAnchor}>
            <IconCircleButton
              icon="more-horizontal"
              accessibilityLabel="More options"
              accessibilityExpanded={menuOpen}
              onPress={() => setMenuOpen(open => !open)}
            />
            {menuOpen ? (
              <View style={styles.overflowMenu}>
                <Pressable
                  accessibilityRole="menuitem"
                  onPress={() => {
                    setMenuOpen(false);
                    setReminderOpen(true);
                  }}
                  style={({ pressed }) => [
                    styles.menuItem,
                    pressed && styles.menuItemPressed,
                  ]}
                >
                  <Feather
                    name="bell"
                    size={18}
                    color={colors.onSurfaceVariant}
                  />
                  <Text style={[typography.bodyMd, styles.menuLabel]}>
                    {reminderEnabled
                      ? 'Availability reminder on'
                      : 'Notify when online'}
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="menuitem"
                  onPress={() => {
                    setMenuOpen(false);
                    setReportSheetOpen(true);
                  }}
                  style={({ pressed }) => [
                    styles.menuItem,
                    pressed && styles.menuItemPressed,
                  ]}
                >
                  <Feather
                    name="flag"
                    size={18}
                    color={colors.onSurfaceVariant}
                  />
                  <Text style={[typography.bodyMd, styles.menuLabel]}>
                    Report creator
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="menuitem"
                  onPress={() => {
                    setMenuOpen(false);
                    setBlockSheetOpen(true);
                  }}
                  style={({ pressed }) => [
                    styles.menuItem,
                    pressed && styles.menuItemPressed,
                  ]}
                >
                  <Feather
                    name="slash"
                    size={18}
                    color={colors.onSurfaceVariant}
                  />
                  <Text style={[typography.bodyMd, styles.menuLabel]}>
                    Block creator
                  </Text>
                </Pressable>
              </View>
            ) : null}
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.gallerySection}>
          <View style={styles.mainPhotoCard}>
            <GalleryPhoto key={mainPhoto ?? 'empty'} uri={mainPhoto} />
            <StatusPill
              status={creator.status}
              size="md"
              label={
                creator.status === 'online'
                  ? 'Online now'
                  : creator.status === 'on_call'
                  ? 'On call'
                  : 'Offline'
              }
              style={styles.onlinePill}
            />
          </View>

          {creator.photos.length > 1 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.thumbRow}
            >
              {creator.photos.slice(0, 5).map((uri, index) => {
                const active = index === selectedPhotoIndex;
                return (
                  <Pressable
                    key={`${creator.id}-photo-${index}`}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    accessibilityLabel={`Photo ${index + 1} of ${
                      creator.fullName
                    }`}
                    onPress={() => setSelectedPhotoIndex(index)}
                    style={[styles.thumb, active && styles.thumbActive]}
                  >
                    <GalleryPhoto key={uri} uri={uri} thumbnail />
                  </Pressable>
                );
              })}
            </ScrollView>
          )}
        </View>

        <View style={styles.bioSection}>
          <View style={styles.nameRow}>
            <Text style={[typography.headlineLg, styles.name]}>
              {creator.fullName}
              {creator.age > 0 ? `, ${creator.age}` : ''}
            </Text>
            {creator.isVerified ? (
              <VerifiedBadge
                size={22}
                onPress={() => setVerifySheetOpen(true)}
              />
            ) : null}
          </View>
          {!!creator.bio && (
            <Text style={[typography.bodyMd, styles.bio]}>{creator.bio}</Text>
          )}
        </View>

        {(!live || voiceSource) && (
          <View style={styles.voiceCard}>
            {voiceSource && voicePlayback !== 'idle' && (
              <Video
                key={voiceSampleUrl}
                source={voiceSource}
                style={styles.voicePlayer}
                paused={voicePlayback === 'paused'}
                controls={false}
                allowsExternalPlayback={false}
                playInBackground={false}
                preventsDisplaySleepDuringVideoPlayback={false}
                ignoreSilentSwitch="ignore"
                onAudioBecomingNoisy={() => setVoicePlayback('paused')}
                onLoad={() =>
                  setVoicePlayback(state => (state === 'loading' ? 'playing' : state))
                }
                onEnd={() => setVoicePlayback('idle')}
                onError={() => {
                  setVoicePlayback('idle');
                  Alert.alert('Could not play the voice intro', 'Try again in a moment.');
                }}
              />
            )}
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ busy: voicePlayback === 'loading' }}
              accessibilityLabel={
                isPlayingVoice
                  ? 'Pause voice introduction'
                  : 'Play voice introduction'
              }
              onPress={() => {
                if (voiceSource) {
                  setVoicePlayback(state => {
                    if (state === 'idle') return 'loading';
                    if (state === 'paused') return 'playing';
                    return 'paused';
                  });
                } else setIsPlayingPreview(playing => !playing);
              }}
              style={({ pressed }) => [
                styles.voicePlayBtn,
                pressed && styles.voicePlayBtnPressed,
              ]}
            >
              {voicePlayback === 'loading' ? (
                <ActivityIndicator color={colors.onPrimary} />
              ) : (
                <Feather
                  name={isPlayingVoice ? 'pause' : 'play'}
                  size={22}
                  color={colors.onPrimary}
                />
              )}
            </Pressable>

            <View style={styles.voiceMeta}>
              <View style={styles.voiceHeader}>
                <Text style={[typography.labelMd, styles.voiceLabel]}>
                  Voice intro
                </Text>
                {!live && (
                  <Text style={[typography.bodySm, styles.voiceDuration]}>
                    {creator.voiceIntroDuration}
                  </Text>
                )}
              </View>
              {!live && (
                <View style={styles.waveformRow}>
                  {WAVEFORM_HEIGHTS.map((height, index) => {
                    const barColor =
                      index < voiceStep - 1
                        ? colors.primaryDark
                        : index <= voiceStep
                        ? colors.primary
                        : colors.border;
                    return (
                      <View
                        key={`bar-${index}`}
                        style={[
                          styles.waveBar,
                          { height, backgroundColor: barColor },
                        ]}
                      />
                    );
                  })}
                </View>
              )}
            </View>
          </View>
        )}

        <View style={styles.chipsBlock}>
          {creator.languages.length > 0 && (
            <View style={styles.chipGroup}>
              <Text style={[typography.titleMd, styles.sectionTitle]}>
                Languages
              </Text>
              <View style={styles.chipWrap}>
                {creator.languages.map(language => (
                  <View key={language} style={styles.languageChip}>
                    <Text style={[typography.labelMd, styles.chipText]}>
                      {language}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {creator.interests.length > 0 && (
            <View style={styles.chipGroup}>
              <Text style={[typography.titleMd, styles.sectionTitle]}>
                Loves talking about
              </Text>
              <View style={styles.chipWrap}>
                {creator.interests.map(interest => (
                  <View key={interest} style={styles.interestChip}>
                    <Text style={[typography.labelMd, styles.chipText]}>
                      {interest}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>

        <View style={styles.ratesSection}>
          <Text style={[typography.titleLg, styles.sectionTitle]}>
            Communication rates
          </Text>
          {plan ? (
            <View style={styles.ratesGrid}>
              <RateCard
                icon="message-circle"
                label="Chat"
                rate={`${creator.rates.chatCoins} coins / message`}
              />
              <RateCard
                icon="phone"
                label="Voice call"
                rate={`${creator.rates.voiceCoinsPerMin} coins / min`}
              />
              <RateCard
                icon="video"
                label="Video call"
                rate={`${creator.rates.videoCoinsPerMin} coins / min`}
              />
              <RateCard
                icon="camera"
                label="Photo sharing"
                rate={`${creator.rates.photoCoins} coins / photo`}
              />
            </View>
          ) : ratesFailed ? (
            <SoftButton label="Retry loading rates" onPress={retryRates} />
          ) : plan === null ? (
            <Text>Rates haven’t been published yet.</Text>
          ) : (
            <View
              style={styles.ratesGrid}
              accessible
              accessibilityRole="progressbar"
              accessibilityLabel="Loading communication rates"
              accessibilityState={{ busy: true }}
            >
              {['chat', 'voice', 'video', 'photo'].map(rate => (
                <View key={rate} style={styles.rateCard}>
                  <SkeletonBox width="70%" height={20} />
                  <SkeletonBox width="55%" height={14} />
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      <View
        style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) }]}
      >
        <SoftButton
          label="Chat"
          icon="message-circle"
          variant="primary"
          onPress={openChat}
          style={styles.chatCta}
        />
        <SoftButton
          label="Voice"
          disabled={!plan && !ratesFailed && plan !== null}
          icon="phone"
          variant="secondary"
          onPress={() => openCallConfirmation('voice')}
        />
        <SoftButton
          label="Video"
          disabled={!plan && !ratesFailed && plan !== null}
          icon="video"
          variant="secondary"
          onPress={() => openCallConfirmation('video')}
        />
      </View>

      <VoiceCallConfirmationSheet
        visible={voiceConfirmOpen}
        creator={creator}
        balance={balance}
        onStartCall={startVoiceCall}
        onCancel={() => setVoiceConfirmOpen(false)}
      />

      <VideoCallConfirmationSheet
        visible={videoConfirmOpen}
        creator={creator}
        balance={balance}
        onStartCall={startVideoCall}
        onCancel={() => setVideoConfirmOpen(false)}
      />

      <InsufficientCoinsSheet
        visible={insufficientContext !== null}
        currentBalance={balance}
        requiredCoins={
          insufficientContext === 'video'
            ? creator.rates.videoCoinsPerMin
            : creator.rates.voiceCoinsPerMin
        }
        context={insufficientContext ?? 'voice'}
        onRecharge={() => {
          setInsufficientContext(null);
          navigation.navigate('BuyCoins', { returnOrigin: 'call' });
        }}
        onCancel={() => setInsufficientContext(null)}
      />

      <CreatorAvailabilityReminderSheet
        visible={reminderOpen}
        creator={creator}
        enabled={reminderEnabled}
        onEnable={() => setCreatorReminder(creator.id, true)}
        onDisable={() => setCreatorReminder(creator.id, false)}
        onClose={() => setReminderOpen(false)}
      />

      <ReportCreatorSheet
        visible={reportSheetOpen}
        creatorName={creator.fullName}
        creatorAvatarUri={creator.photos[0]}
        onContinue={category => {
          setReportSheetOpen(false);
          navigation.navigate('ReportDetails', {
            creatorId: creator.id,
            creatorName: creator.fullName,
            creatorAvatarUri: creator.photos[0],
            category,
            relatedSession: 'Creator profile',
          });
        }}
        onClose={() => setReportSheetOpen(false)}
      />

      <BlockConfirmationSheet
        visible={blockSheetOpen}
        creatorName={creator.fullName}
        creatorAvatarUri={creator.photos[0]}
        showSuccessStep
        onConfirmBlock={() => {
          setBlockSheetOpen(false);
          blockCreatorAccount(creator);
          showToast({ variant: 'creator_blocked' });
          navigation.goBack();
        }}
        onCancel={() => setBlockSheetOpen(false)}
      />

      <CreatorVerificationSheet
        visible={verifySheetOpen}
        onVisitSafetyCentre={() => {
          setVerifySheetOpen(false);
          navigation.navigate('SafetyCentre');
        }}
        onClose={() => setVerifySheetOpen(false)}
      />
    </ScreenSafeArea>
  );
}

function GalleryPhoto({
  uri,
  thumbnail = false,
}: {
  uri?: string;
  thumbnail?: boolean;
}) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'failed'>(
    'loading',
  );
  if (!uri || status === 'failed') {
    return (
      <View style={[styles.mainPhoto, styles.photoPlaceholder]}>
        <Feather
          name="user"
          size={thumbnail ? 20 : 48}
          color={colors.onSurfaceVariant}
        />
      </View>
    );
  }
  return (
    <>
      <Image
        source={{ uri }}
        style={styles.mainPhoto}
        resizeMode="cover"
        onLoad={() => setStatus('loaded')}
        onError={() => setStatus('failed')}
      />
      {status === 'loading' && (
        <View
          pointerEvents="none"
          style={StyleSheet.absoluteFill}
          accessible={!thumbnail}
          accessibilityRole={thumbnail ? undefined : 'progressbar'}
          accessibilityLabel={thumbnail ? undefined : 'Loading creator photo'}
          accessibilityState={thumbnail ? undefined : { busy: true }}
        >
          <SkeletonBox height="100%" borderRadius={0} />
        </View>
      )}
    </>
  );
}

function RateCard({
  icon,
  label,
  rate,
}: {
  icon: string;
  label: string;
  rate: string;
}) {
  return (
    <View style={styles.rateCard}>
      <View style={styles.rateHeader}>
        <Feather name={icon} size={18} color={colors.onSurface} />
        <Text style={[typography.labelMd, styles.rateLabel]}>{label}</Text>
      </View>
      <Text style={[typography.bodyMd, styles.rateValue]}>{rate}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  voicePlayer: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
  },
  photoPlaceholder: { alignItems: 'center', justifyContent: 'center' },
  screen: {
    backgroundColor: colors.surface,
  },
  header: {
    zIndex: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    paddingHorizontal: space.pageMargin,
    paddingVertical: 12,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    color: colors.onSurface,
  },
  headerActionsRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  heartHeaderBtn: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartHeaderBtnActive: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primaryDark,
  },
  menuAnchor: {
    position: 'relative',
  },
  overflowMenu: {
    position: 'absolute',
    right: 0,
    top: 48,
    width: 192,
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: space.xs,
    zIndex: 30,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingHorizontal: space.md,
    paddingVertical: 10,
  },
  menuItemPressed: {
    backgroundColor: colors.surfaceSecondary,
  },
  menuLabel: {
    color: colors.onSurface,
  },
  content: {
    paddingHorizontal: space.pageMargin,
    paddingTop: space.md,
    paddingBottom: 28,
    gap: space.section,
  },
  gallerySection: {
    gap: space.sm,
  },
  mainPhotoCard: {
    aspectRatio: 4 / 5,
    width: '100%',
    borderRadius: radii.xl,
    overflow: 'hidden',
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  mainPhoto: {
    width: '100%',
    height: '100%',
  },
  onlinePill: {
    position: 'absolute',
    top: 12,
    left: 12,
  },
  thumbRow: {
    flexDirection: 'row',
    gap: space.sm,
  },
  thumb: {
    width: 64,
    height: 64,
    flexShrink: 0,
    borderRadius: radii.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceSecondary,
  },
  thumbActive: {
    borderWidth: 2,
    borderColor: colors.primary,
  },
  bioSection: {
    gap: space.sm,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    flexWrap: 'wrap',
  },
  name: {
    color: colors.onSurface,
  },
  bio: {
    color: colors.onSurfaceVariant,
  },
  voiceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  voicePlayBtn: {
    width: 48,
    height: 48,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  voicePlayBtnPressed: {
    backgroundColor: colors.primaryDark,
  },
  voiceMeta: {
    flex: 1,
    gap: space.xs,
  },
  voiceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  voiceLabel: {
    color: colors.onSurface,
  },
  voiceDuration: {
    color: colors.onSurfaceVariant,
    fontVariant: ['tabular-nums'],
  },
  waveformRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    height: 20,
  },
  waveBar: {
    width: 4,
    borderRadius: radii.pill,
  },
  chipsBlock: {
    gap: space.md,
  },
  chipGroup: {
    gap: space.sm,
  },
  sectionTitle: {
    color: colors.onSurface,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
  },
  languageChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  interestChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
  },
  chipText: {
    color: colors.onSurface,
  },
  ratesSection: {
    gap: space.sm,
  },
  ratesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
  },
  rateCard: {
    width: '48.8%',
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: space.xs,
  },
  rateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  rateLabel: {
    color: colors.onSurface,
  },
  rateValue: {
    color: colors.onSurfaceVariant,
    fontVariant: ['tabular-nums'],
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingHorizontal: space.pageMargin,
    paddingTop: 12,
    backgroundColor: colors.surfaceCard,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  chatCta: {
    flex: 1,
  },
});
