import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { InsufficientCoinsSheet } from '../../components/chat/InsufficientCoinsSheet';
import { FilterChip } from '../../components/FilterChip';
import { IconCircleButton } from '../../components/IconCircleButton';
import { CreatorAvailabilityReminderSheet } from '../../components/notifications/CreatorAvailabilityReminderSheet';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { SoftButton } from '../../components/SoftButton';
import { VerifiedBadge } from '../../components/VerifiedBadge';
import { VideoCallConfirmationSheet } from '../../components/video/VideoCallConfirmationSheet';
import { VoiceCallConfirmationSheet } from '../../components/voice/VoiceCallConfirmationSheet';
import { useCallsNotifications } from '../../context/CallsNotificationsContext';
import { useProfileSettings } from '../../context/ProfileSettingsContext';
import { useWallet } from '../../context/WalletContext';
import { type DiscoverCreator, MOCK_CREATORS } from '../../data/mockCreators';
import { applyPlatformRates, usePublishedPlan } from '../../hooks/usePricingCatalog';
import type { RootStackParamList } from '../../navigation/types';
import { accountService, type DiscoveryCreator } from '../../services/account.service';
import { colors, radii, space, typography } from '../../theme/tokens';
import { launchVideoCallFlow } from '../../utils/videoCallLaunch';
import { launchVoiceCallFlow } from '../../utils/voiceCallLaunch';
import { toCreatorProfile } from '../../utils/discoveryCreator';

type Props = NativeStackScreenProps<RootStackParamList, 'FavouriteCreators'>;

/** Saved favourite creators directory with search, Online filter, quick actions, and empty state. */
export function FavouriteCreatorsScreen({ navigation }: Props) {
  const { balance } = useWallet();
  const { favouriteCreatorIds, toggleFavourite } = useProfileSettings();
  const { isReminderEnabled, setCreatorReminder } = useCallsNotifications();
  const { data: plan } = usePublishedPlan();
  const [liveCreators, setLiveCreators] = useState<DiscoveryCreator[]>([]);
  useFocusEffect(useCallback(() => {
    let active = true;
    accountService.discoveryCreators().then(
      result => { if (active) setLiveCreators(result.creators); },
      () => {},
    );
    return () => { active = false; };
  }, []));
  const liveById = useMemo(() => new Map(liveCreators.map(item => [item.id, item])), [liveCreators]);

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'online'>('all');
  const [previewEmpty, setPreviewEmpty] = useState(false);
  const [voiceTarget, setVoiceTarget] = useState<DiscoverCreator | null>(null);
  const [videoTarget, setVideoTarget] = useState<DiscoverCreator | null>(null);
  const [reminderTarget, setReminderTarget] = useState<DiscoverCreator | null>(
    null,
  );
  const [insufficient, setInsufficient] = useState<{
    context: 'voice' | 'video';
    requiredCoins: number;
  } | null>(null);

  const savedCreators = useMemo(
    () =>
      [...MOCK_CREATORS, ...liveCreators.map(toCreatorProfile)]
        .filter(creator => favouriteCreatorIds.includes(creator.id))
        .map(creator => applyPlatformRates(creator, plan)),
    [favouriteCreatorIds, liveCreators, plan],
  );

  const visibleCreators = useMemo(() => {
    if (previewEmpty) return [];
    const q = query.trim().toLowerCase();
    return savedCreators.filter(creator => {
      if (filter === 'online' && creator.status !== 'online') return false;
      if (!q) return true;
      return `${creator.fullName} ${creator.languages.join(' ')}`
        .toLowerCase()
        .includes(q);
    });
  }, [filter, previewEmpty, query, savedCreators]);

  const openChat = (creator: DiscoverCreator) => {
    if (liveById.has(creator.id)) {
      navigation.navigate('ChatThread', {
        peerId: creator.id,
        peerName: creator.fullName,
        peerAvatarUri: liveById.get(creator.id)?.avatarUrl ?? undefined,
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

  const startVoice = (creator: DiscoverCreator) => {
    setVoiceTarget(null);
    if (balance < creator.rates.voiceCoinsPerMin) {
      setInsufficient({
        context: 'voice',
        requiredCoins: creator.rates.voiceCoinsPerMin,
      });
      return;
    }
    launchVoiceCallFlow(navigation, creator).catch(() => {});
  };

  const startVideo = (creator: DiscoverCreator) => {
    setVideoTarget(null);
    if (balance < creator.rates.videoCoinsPerMin) {
      setInsufficient({
        context: 'video',
        requiredCoins: creator.rates.videoCoinsPerMin,
      });
      return;
    }
    launchVideoCallFlow(navigation, creator).catch(() => {});
  };

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <IconCircleButton
            icon="arrow-left"
            accessibilityLabel="Back to My Profile"
            onPress={() => navigation.goBack()}
          />
          <Text style={[typography.headlineMd, styles.headerTitle]}>
            Your favourites
          </Text>
        </View>

        {savedCreators.length > 0 ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => setPreviewEmpty(prev => !prev)}
            style={styles.emptyToggle}>
            <Text style={[typography.labelSm, styles.emptyToggleText]}>
              {previewEmpty ? 'Show list' : 'Empty'}
            </Text>
          </Pressable>
        ) : null}
      </View>

      {savedCreators.length === 0 || previewEmpty ? (
        <View style={styles.emptyWrap}>
          <View style={styles.heartCircle}>
            <MaterialIcons
              name="favorite-border"
              size={44}
              color={colors.primaryDark}
            />
          </View>
          <View style={styles.emptyCopy}>
            <Text style={[typography.headlineMd, styles.emptyHeadline]}>
              Keep your favourites close.
            </Text>
            <Text style={[typography.bodyMd, styles.emptySupporting]}>
              Save the people you enjoy talking to and find them here anytime.
            </Text>
          </View>
          <View style={styles.emptyBtnWrap}>
            <SoftButton
              label="Explore People"
              variant="primary"
              onPress={() => navigation.popToTop()}
            />
          </View>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          <View style={styles.searchWrap}>
            <MaterialIcons
              name="search"
              size={20}
              color={colors.onSurfaceVariant}
            />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search favourites..."
              placeholderTextColor={colors.onSurfaceVariant}
              style={styles.searchInput}
            />
          </View>

          <View style={styles.filterRow}>
            <FilterChip
              label="All"
              active={filter === 'all'}
              onPress={() => setFilter('all')}
            />
            <FilterChip
              label="Online"
              active={filter === 'online'}
              onPress={() => setFilter('online')}
            />
          </View>

          <View style={styles.list}>
            {visibleCreators.map(creator => {
              const isOnline = creator.status === 'online';
              return (
                <View key={creator.id} style={styles.card}>
                  <View style={styles.cardTop}>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() =>
                        navigation.navigate('CreatorProfile', {
                          creatorId: creator.id,
                          creator,
                          discoveryCreator: liveById.get(creator.id),
                        })
                      }
                      style={styles.creatorInfo}>
                      <View style={styles.avatarWrap}>
                        <Image
                          source={{ uri: liveById.get(creator.id)?.avatarUrl ?? creator.photos[0] }}
                          style={styles.avatar}
                          resizeMode="cover"
                        />
                        {isOnline ? <View style={styles.onlineDot} /> : null}
                      </View>

                      <View style={styles.meta}>
                        <View style={styles.nameRow}>
                          <Text
                            numberOfLines={1}
                            style={[typography.titleMd, styles.name]}>
                            {creator.firstName}{creator.age > 0 ? `, ${creator.age}` : ''}
                          </Text>
                          {creator.isVerified ? <VerifiedBadge size={16} /> : null}
                        </View>
                        <Text
                          numberOfLines={1}
                          style={[typography.bodySm, styles.langs]}>
                          {creator.languages.slice(0, 2).join(', ')} ·{' '}
                          {isOnline
                            ? 'Online now'
                            : creator.status === 'on_call'
                            ? 'On call'
                            : 'Offline'}
                        </Text>
                        {(plan || !liveById.has(creator.id)) && <Text style={[typography.labelSm, styles.rates]}>
                          {creator.rates.chatCoins} coins/msg ·{' '}
                          {creator.rates.voiceCoinsPerMin}/min voice
                        </Text>}
                      </View>
                    </Pressable>

                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Remove ${creator.firstName} from favourites`}
                      onPress={() => toggleFavourite(creator.id)}
                      style={styles.heartBtn}>
                      <MaterialIcons
                        name="favorite"
                        size={20}
                        color={colors.onPrimaryLight}
                      />
                    </Pressable>
                  </View>

                  <View style={styles.actionsRow}>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => openChat(creator)}
                      style={({ pressed }) => [
                        styles.chatBtn,
                        pressed && styles.chatBtnPressed,
                      ]}>
                      <MaterialIcons
                        name="chat-bubble"
                        size={18}
                        color={colors.onSurfaceSecondary}
                      />
                      <Text style={[typography.labelMd, styles.chatBtnText]}>
                        Chat
                      </Text>
                    </Pressable>

                    {creator.status === 'offline' ? (
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => setReminderTarget(creator)}
                        style={({ pressed }) => [
                          styles.chatBtn,
                          pressed && styles.chatBtnPressed,
                        ]}>
                        <MaterialIcons
                          name="notifications-active"
                          size={18}
                          color={colors.onSurfaceSecondary}
                        />
                        <Text style={[typography.labelMd, styles.chatBtnText]}>
                          Notify Me
                        </Text>
                      </Pressable>
                    ) : !liveById.has(creator.id) ? (
                      <Pressable
                        accessibilityRole="button"
                        onPress={() =>
                          creator.quickAction === 'call'
                            ? setVoiceTarget(creator)
                            : setVideoTarget(creator)
                        }
                        style={({ pressed }) => [
                          styles.callBtn,
                          pressed && styles.callBtnPressed,
                        ]}>
                        <MaterialIcons
                          name={
                            creator.quickAction === 'call' ? 'call' : 'videocam'
                          }
                          size={18}
                          color={colors.onPrimary}
                        />
                        <Text style={[typography.labelMd, styles.callBtnText]}>
                          {creator.quickAction === 'call'
                            ? 'Voice Call'
                            : 'Video Call'}
                        </Text>
                      </Pressable>
                    ) : null}
                  </View>
                </View>
              );
            })}
          </View>
        </ScrollView>
      )}

      {voiceTarget ? (
        <VoiceCallConfirmationSheet
          visible
          creator={voiceTarget}
          balance={balance}
          onStartCall={() => startVoice(voiceTarget)}
          onCancel={() => setVoiceTarget(null)}
        />
      ) : null}

      {videoTarget ? (
        <VideoCallConfirmationSheet
          visible
          creator={videoTarget}
          balance={balance}
          onStartCall={() => startVideo(videoTarget)}
          onCancel={() => setVideoTarget(null)}
        />
      ) : null}

      {reminderTarget ? (
        <CreatorAvailabilityReminderSheet
          visible
          creator={reminderTarget}
          enabled={isReminderEnabled(reminderTarget.id)}
          onEnable={() => setCreatorReminder(reminderTarget.id, true)}
          onDisable={() => setCreatorReminder(reminderTarget.id, false)}
          onClose={() => setReminderTarget(null)}
        />
      ) : null}

      <InsufficientCoinsSheet
        visible={insufficient !== null}
        currentBalance={balance}
        requiredCoins={insufficient?.requiredCoins ?? 30}
        context={insufficient?.context ?? 'voice'}
        onRecharge={() => {
          setInsufficient(null);
          navigation.navigate('BuyCoins', { returnOrigin: 'call' });
        }}
        onCancel={() => setInsufficient(null)}
      />
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surface,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.pageMargin,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerTitle: {
    color: colors.onSurface,
  },
  emptyToggle: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyToggleText: {
    color: colors.onSurface,
  },
  content: {
    paddingHorizontal: space.pageMargin,
    paddingTop: space.md,
    paddingBottom: space.xl,
    gap: 16,
  },
  searchWrap: {
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    color: colors.onSurface,
    ...typography.bodyMd,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  list: {
    gap: 12,
  },
  card: {
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.md,
    gap: 12,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  creatorInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minWidth: 0,
  },
  avatarWrap: {
    position: 'relative',
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: colors.border,
  },
  onlineDot: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.success,
    borderWidth: 2,
    borderColor: colors.surfaceCard,
  },
  meta: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  name: {
    color: colors.onSurface,
    flexShrink: 1,
  },
  langs: {
    color: colors.onSurfaceVariant,
  },
  rates: {
    color: colors.onSurface,
    fontVariant: ['tabular-nums'],
  },
  heartBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  chatBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSecondary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  chatBtnPressed: {
    backgroundColor: colors.border,
  },
  chatBtnText: {
    color: colors.onSurfaceSecondary,
  },
  callBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  callBtnPressed: {
    backgroundColor: colors.primaryDark,
  },
  callBtnText: {
    color: colors.onPrimary,
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.pageMargin,
    gap: 20,
  },
  heartCircle: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCopy: {
    maxWidth: 290,
    alignItems: 'center',
    gap: 6,
  },
  emptyHeadline: {
    color: colors.onSurface,
    textAlign: 'center',
  },
  emptySupporting: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  emptyBtnWrap: {
    width: '100%',
    maxWidth: 260,
  },
});
