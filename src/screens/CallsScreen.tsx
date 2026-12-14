import {
  useNavigation,
  useFocusEffect,
  type CompositeNavigationProp,
} from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { CallHistoryOptionsSheet } from '../components/calls/CallHistoryOptionsSheet';
import { InsufficientCoinsSheet } from '../components/chat/InsufficientCoinsSheet';
import { CoinBalancePill } from '../components/CoinBalancePill';
import { FilterChip } from '../components/FilterChip';
import { ScreenSafeArea } from '../components/ScreenSafeArea';
import { SoftButton } from '../components/SoftButton';
import { VerifiedBadge } from '../components/VerifiedBadge';
import { VideoCallConfirmationSheet } from '../components/video/VideoCallConfirmationSheet';
import { VoiceCallConfirmationSheet } from '../components/voice/VoiceCallConfirmationSheet';
import {
  type CallHistoryItem,
  type DateBucket,
  useCallsNotifications,
} from '../context/CallsNotificationsContext';
import { useWallet } from '../context/WalletContext';
import { useProfileContext } from '../context/ProfileContext';
import type { MainTabParamList, RootStackParamList } from '../navigation/types';
import { colors, radii, space, typography } from '../theme/tokens';
import { launchVideoCallFlow } from '../utils/videoCallLaunch';
import { launchVoiceCallFlow } from '../utils/voiceCallLaunch';
import { viewCallCreator } from '../utils/callHistoryProfile';

type Nav = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Calls'>,
  NativeStackNavigationProp<RootStackParamList>
>;

type CallFilter = 'all' | 'voice' | 'video' | 'missed';

const FILTERS: { key: CallFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'voice', label: 'Voice' },
  { key: 'video', label: 'Video' },
  { key: 'missed', label: 'Missed' },
];

const BUCKET_ORDER: DateBucket[] = ['Today', 'Yesterday', 'Earlier'];

/** Main Calls tab with search bar, Voice/Video/Missed filters, quick redial, options sheet, and empty state. */
export function CallsScreen() {
  const navigation = useNavigation<Nav>();
  const isCreator = useProfileContext().account?.creatorProfile?.isActive;
  const { balance } = useWallet();
  const {
    callHistory,
    callHistoryLoading,
    callHistoryError,
    callRatesAvailable,
    refreshCallHistory,
    removeCallFromHistory,
  } = useCallsNotifications();
  useFocusEffect(
    useCallback(() => {
      void refreshCallHistory();
    }, [refreshCallHistory]),
  );

  const [filter, setFilter] = useState<CallFilter>('all');
  const [optionsCall, setOptionsCall] = useState<CallHistoryItem | null>(null);
  const [confirmVoiceCall, setConfirmVoiceCall] =
    useState<CallHistoryItem | null>(null);
  const [confirmVideoCall, setConfirmVideoCall] =
    useState<CallHistoryItem | null>(null);
  const [insufficientTarget, setInsufficientTarget] = useState<{
    context: 'voice' | 'video';
    requiredCoins: number;
  } | null>(null);

  const visibleCalls = useMemo(() => {
    return callHistory.filter(item => {
      if (filter === 'voice') return item.media === 'voice';
      if (filter === 'video') return item.media === 'video';
      if (filter === 'missed') return item.status === 'Missed';
      return true;
    });
  }, [callHistory, filter]);

  const grouped = useMemo(
    () =>
      BUCKET_ORDER.map(bucket => ({
        bucket,
        items: visibleCalls.filter(item => item.dateGroup === bucket),
      })).filter(group => group.items.length > 0),
    [visibleCalls],
  );

  const openChatWith = (call: CallHistoryItem) => {
    navigation.navigate('ChatThread', {
      peerId: call.creator.id,
      peerName: call.creator.fullName,
      peerAvatarUri: call.creator.photos[0],
      peerVerified: call.creator.isVerified,
      peerStatus: call.creator.status,
      creatorId: call.peerIsCreator ? call.creator.id : undefined,
      peerIsCreator: call.peerIsCreator,
    });
  };

  const triggerCallConfirmation = (
    call: CallHistoryItem,
    forcedMedia?: 'voice' | 'video',
  ) => {
    if (!call.peerIsCreator) return;
    if (!callRatesAvailable) {
      Alert.alert(
        'Call rates unavailable',
        'Refresh call history and try again.',
      );
      return;
    }
    const media = forcedMedia ?? call.media;
    if (media === 'video') {
      setConfirmVideoCall(call);
    } else {
      setConfirmVoiceCall(call);
    }
  };

  const startVoiceCall = (call: CallHistoryItem) => {
    setConfirmVoiceCall(null);
    const rate = call.creator.rates.voiceCoinsPerMin;
    if (balance < rate) {
      setInsufficientTarget({ context: 'voice', requiredCoins: rate });
      return;
    }
    launchVoiceCallFlow(navigation, call.creator).catch(() => {});
  };

  const startVideoCall = (call: CallHistoryItem) => {
    setConfirmVideoCall(null);
    const rate = call.creator.rates.videoCoinsPerMin;
    if (balance < rate) {
      setInsufficientTarget({ context: 'video', requiredCoins: rate });
      return;
    }
    launchVideoCallFlow(navigation, call.creator).catch(() => {});
  };

  return (
    <ScreenSafeArea style={styles.screen}>
      <View style={styles.header}>
        <Text style={[typography.headlineLg, styles.title]}>Calls</Text>

        <View style={styles.headerRight}>
          <CoinBalancePill
            balance={balance}
            onPress={() => navigation.navigate('MyWallet')}
          />
        </View>
      </View>

      {callHistoryError && (
        <View style={styles.emptyBtnWrap}>
          <SoftButton
            label="Retry loading call history"
            onPress={() => void refreshCallHistory()}
          />
        </View>
      )}
      {callHistory.length === 0 && callHistoryLoading ? (
        <ActivityIndicator accessibilityLabel="Loading call history" />
      ) : callHistory.length === 0 ? (
        !callHistoryError && (
          <View style={styles.emptyWrap}>
            <View style={styles.emptyIllustrationCircle}>
              <MaterialIcons name="call" size={44} color={colors.primaryDark} />
            </View>
            <View style={styles.emptyCopy}>
              <Text style={[typography.headlineMd, styles.emptyHeadline]}>
                A hello is all it takes.
              </Text>
              <Text style={[typography.bodyMd, styles.emptySupporting]}>
                Your voice and video conversations will appear here.
              </Text>
            </View>
            <View style={styles.emptyBtnWrap}>
              {!isCreator && <SoftButton
                label="Discover people"
                variant="primary"
                onPress={() => navigation.navigate('Discover')}
              />}
            </View>
          </View>
        )
      ) : (
        <ScrollView
          refreshControl={
            <RefreshControl
              refreshing={callHistoryLoading}
              onRefresh={() => void refreshCallHistory()}
            />
          }
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Search calls or creators"
            onPress={() => navigation.navigate('SearchCallHistory')}
            style={({ pressed }) => [
              styles.searchBar,
              pressed && styles.searchBarPressed,
            ]}
          >
            <MaterialIcons
              name="search"
              size={20}
              color={colors.onSurfaceVariant}
            />
            <Text style={[typography.bodyMd, styles.searchPlaceholder]}>
              Search calls or creators...
            </Text>
          </Pressable>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
          >
            {FILTERS.map(item => (
              <FilterChip
                key={item.key}
                label={item.label}
                active={filter === item.key}
                onPress={() => setFilter(item.key)}
              />
            ))}
          </ScrollView>

          {grouped.length === 0 ? (
            <View style={styles.emptyFilterCard}>
              <Text style={[typography.titleMd, styles.emptyFilterTitle]}>
                No {filter} calls yet
              </Text>
              <Text style={[typography.bodyMd, styles.emptyFilterBody]}>
                Try switching filters to view your recent conversations.
              </Text>
            </View>
          ) : (
            grouped.map(group => (
              <View key={group.bucket} style={styles.group}>
                <Text style={[typography.labelMd, styles.groupTitle]}>
                  {group.bucket}
                </Text>
                <View style={styles.groupList}>
                  {group.items.map(item => {
                    const isMissed = item.status === 'Missed';
                    return (
                      <View key={item.id} style={styles.callCard}>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Call details with ${item.creator.fullName}`}
                          onPress={() =>
                            navigation.navigate('CallDetails', {
                              callId: item.id,
                            })
                          }
                          style={styles.callMain}
                        >
                          <View style={styles.avatarWrap}>
                            {item.creator.photos[0] ? (
                              <Image
                                source={{ uri: item.creator.photos[0] }}
                                style={styles.avatar}
                                resizeMode="cover"
                              />
                            ) : (
                              <View
                                style={[styles.avatar, styles.avatarFallback]}
                              >
                                <MaterialIcons
                                  name="person"
                                  size={22}
                                  color={colors.onSurfaceVariant}
                                />
                              </View>
                            )}
                            {item.creator.status === 'online' ? (
                              <View style={styles.onlineDot} />
                            ) : null}
                          </View>

                          <View style={styles.callMeta}>
                            <View style={styles.nameRow}>
                              <Text
                                numberOfLines={1}
                                style={[typography.labelLg, styles.peerName]}
                              >
                                {item.creator.fullName}
                              </Text>
                              {item.creator.isVerified ? (
                                <VerifiedBadge size={16} />
                              ) : null}
                            </View>

                            {isMissed ? (
                              <View style={styles.missedRow}>
                                <View style={styles.missedBadge}>
                                  <MaterialIcons
                                    name={
                                      item.media === 'video'
                                        ? 'missed-video-call'
                                        : 'call-missed'
                                    }
                                    size={13}
                                    color={colors.onError}
                                  />
                                  <Text
                                    style={[
                                      typography.labelSm,
                                      styles.missedText,
                                    ]}
                                  >
                                    Missed
                                  </Text>
                                </View>
                                <Text
                                  numberOfLines={1}
                                  style={[typography.bodySm, styles.timeText]}
                                >
                                  {item.timeLabel}
                                </Text>
                              </View>
                            ) : (
                              <View style={styles.completedRow}>
                                <MaterialIcons
                                  name={
                                    item.direction === 'outgoing'
                                      ? 'call-made'
                                      : 'call-received'
                                  }
                                  size={15}
                                  color={colors.onSurfaceVariant}
                                />
                                <MaterialIcons
                                  name={
                                    item.media === 'video' ? 'videocam' : 'call'
                                  }
                                  size={15}
                                  color={colors.onSurfaceVariant}
                                />
                                <Text
                                  numberOfLines={1}
                                  style={[typography.bodySm, styles.timeText]}
                                >
                                  {item.timeLabel}
                                </Text>
                              </View>
                            )}
                          </View>
                        </Pressable>

                        <View style={styles.actionsRow}>
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Call options for ${item.creator.firstName}`}
                            onPress={() => setOptionsCall(item)}
                            style={({ pressed }) => [
                              styles.moreBtn,
                              pressed && styles.moreBtnPressed,
                            ]}
                          >
                            <MaterialIcons
                              name="more-vert"
                              size={18}
                              color={colors.onSurfaceSecondary}
                            />
                          </Pressable>

                          {item.peerIsCreator && (
                            <Pressable
                              accessibilityRole="button"
                              accessibilityLabel={`Redial ${item.creator.firstName}`}
                              onPress={() => triggerCallConfirmation(item)}
                              style={({ pressed }) => [
                                styles.redialBtn,
                                pressed && styles.redialBtnPressed,
                              ]}
                            >
                              <MaterialIcons
                                name={
                                  item.media === 'video' ? 'videocam' : 'call'
                                }
                                size={20}
                                color={colors.onPrimary}
                              />
                            </Pressable>
                          )}
                        </View>
                      </View>
                    );
                  })}
                </View>
              </View>
            ))
          )}
        </ScrollView>
      )}

      <CallHistoryOptionsSheet
        visible={optionsCall !== null}
        call={optionsCall}
        onViewProfile={() => {
          const target = optionsCall;
          setOptionsCall(null);
          if (target) void viewCallCreator(navigation, target.creator.id);
        }}
        onSendMessage={() => {
          const target = optionsCall;
          setOptionsCall(null);
          if (target) openChatWith(target);
        }}
        onStartVoiceCall={() => {
          const target = optionsCall;
          setOptionsCall(null);
          if (target) triggerCallConfirmation(target, 'voice');
        }}
        onStartVideoCall={() => {
          const target = optionsCall;
          setOptionsCall(null);
          if (target) triggerCallConfirmation(target, 'video');
        }}
        onViewCallDetails={() => {
          const target = optionsCall;
          setOptionsCall(null);
          if (target) {
            navigation.navigate('CallDetails', { callId: target.id });
          }
        }}
        onRemoveFromHistory={() => {
          const target = optionsCall;
          setOptionsCall(null);
          if (target) removeCallFromHistory(target.id);
        }}
        onReportIssue={() => {
          setOptionsCall(null);
          navigation.navigate('PaymentSupport', {});
        }}
        onClose={() => setOptionsCall(null)}
      />

      {confirmVoiceCall ? (
        <VoiceCallConfirmationSheet
          visible
          creator={confirmVoiceCall.creator}
          balance={balance}
          onStartCall={() => startVoiceCall(confirmVoiceCall)}
          onCancel={() => setConfirmVoiceCall(null)}
        />
      ) : null}

      {confirmVideoCall ? (
        <VideoCallConfirmationSheet
          visible
          creator={confirmVideoCall.creator}
          balance={balance}
          onStartCall={() => startVideoCall(confirmVideoCall)}
          onCancel={() => setConfirmVideoCall(null)}
        />
      ) : null}

      <InsufficientCoinsSheet
        visible={insufficientTarget !== null}
        currentBalance={balance}
        requiredCoins={insufficientTarget?.requiredCoins ?? 30}
        context={insufficientTarget?.context ?? 'voice'}
        onRecharge={() => {
          setInsufficientTarget(null);
          navigation.navigate('BuyCoins', { returnOrigin: 'call' });
        }}
        onCancel={() => setInsufficientTarget(null)}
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
  title: {
    color: colors.onSurface,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  avatarFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceSecondary,
  },
  content: {
    paddingHorizontal: space.pageMargin,
    paddingTop: space.md,
    paddingBottom: 24,
    gap: 16,
  },
  searchBar: {
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: space.md,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchBarPressed: {
    backgroundColor: colors.surfaceSecondary,
  },
  searchPlaceholder: {
    color: colors.onSurfaceVariant,
  },
  filterRow: {
    gap: 8,
  },
  group: {
    gap: 10,
  },
  groupTitle: {
    color: colors.onSurfaceVariant,
  },
  groupList: {
    gap: 10,
  },
  callCard: {
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  callMain: {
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
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceSecondary,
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
  callMeta: {
    flex: 1,
    gap: 4,
    minWidth: 0,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  peerName: {
    color: colors.onSurface,
    flexShrink: 1,
  },
  completedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  missedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  missedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radii.pill,
    backgroundColor: colors.error,
  },
  missedText: {
    color: colors.onError,
  },
  timeText: {
    color: colors.onSurfaceVariant,
    fontVariant: ['tabular-nums'],
    flexShrink: 1,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  moreBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreBtnPressed: {
    backgroundColor: colors.border,
  },
  redialBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  redialBtnPressed: {
    backgroundColor: colors.primaryDark,
  },
  emptyFilterCard: {
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
    alignItems: 'center',
    gap: 6,
  },
  emptyFilterTitle: {
    color: colors.onSurface,
  },
  emptyFilterBody: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.pageMargin,
    gap: 20,
  },
  emptyIllustrationCircle: {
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
    maxWidth: 280,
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
