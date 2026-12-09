import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { checkNotifications, RESULTS } from 'react-native-permissions';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { FilterChip } from '../../components/FilterChip';
import { IconCircleButton } from '../../components/IconCircleButton';
import { NotificationPermissionDeniedSheet } from '../../components/notifications/NotificationPermissionDeniedSheet';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { SoftButton } from '../../components/SoftButton';
import {
  type AppNotificationItem,
  type DateBucket,
  useCallsNotifications,
} from '../../context/CallsNotificationsContext';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'NotificationCentre'>;
type FilterKey = 'all' | 'unread';

const BUCKET_ORDER: DateBucket[] = ['Today', 'Yesterday', 'Earlier'];

/** Notification Centre grouped by date with unread filter, deep links, and empty state. */
export function NotificationCentreScreen({ navigation }: Props) {
  const {
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useCallsNotifications();

  const [filter, setFilter] = useState<FilterKey>('all');
  const [previewEmpty, setPreviewEmpty] = useState(false);
  const [osPermStatus, setOsPermStatus] = useState<string>(RESULTS.GRANTED);
  const [deniedSheetOpen, setDeniedSheetOpen] = useState(false);

  useEffect(() => {
    checkNotifications()
      .then(res => setOsPermStatus(res.status))
      .catch(() => {});
  }, []);

  const visibleNotifications = useMemo(() => {
    if (previewEmpty) return [];
    if (filter === 'unread') {
      return notifications.filter(item => item.unread);
    }
    return notifications;
  }, [filter, notifications, previewEmpty]);

  const grouped = useMemo(
    () =>
      BUCKET_ORDER.map(bucket => ({
        bucket,
        items: visibleNotifications.filter(item => item.dateGroup === bucket),
      })).filter(group => group.items.length > 0),
    [visibleNotifications],
  );

  const openNotification = (item: AppNotificationItem) => {
    markNotificationRead(item.id);
    const t = item.target;
    switch (t.route) {
      case 'ChatThread':
        navigation.navigate('ChatThread', {
          chatId: `chat-${t.creator.id}`,
          peerId: t.creator.id,
          peerName: t.creator.fullName,
          peerAvatarUri: t.creator.photos[0],
          peerVerified: t.creator.isVerified,
          peerStatus: t.creator.status,
          creatorId: t.creator.id,
          peerIsCreator: true,
        });
        return;
      case 'CallDetails':
        navigation.navigate('CallDetails', { callId: t.callId });
        return;
      case 'CreatorProfile':
        navigation.navigate('CreatorProfile', {
          creatorId: t.creator.id,
          creator: t.creator,
        });
        return;
      case 'TransactionDetails':
        navigation.navigate('TransactionDetails', {
          transactionId: t.transactionId,
        });
        return;
      case 'RefundDetails':
        navigation.navigate('RefundDetails', { transactionId: t.transactionId });
        return;
      case 'PaymentSupport':
        navigation.navigate('PaymentSupport', {
          selectedTransactionId: t.transactionId,
        });
        return;
      case 'HowCoinsWork':
        navigation.navigate('HowCoinsWork');
    }
  };

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <IconCircleButton
            icon="arrow-left"
            accessibilityLabel="Back"
            onPress={() => navigation.goBack()}
          />
          <Text style={[typography.headlineMd, styles.headerTitle]}>
            Notifications
          </Text>
        </View>

        <View style={styles.headerRight}>
          {unreadCount > 0 && !previewEmpty ? (
            <Pressable
              accessibilityRole="button"
              onPress={markAllNotificationsRead}
              style={styles.markReadBtn}>
              <Text style={[typography.labelSm, styles.markReadText]}>
                Mark all read
              </Text>
            </Pressable>
          ) : null}

          <IconCircleButton
            icon="settings"
            accessibilityLabel="Notification settings"
            onPress={() => navigation.navigate('NotificationPreferences')}
          />
        </View>
      </View>

      {grouped.length === 0 ? (
        <View style={styles.emptyWrap}>
          <View style={styles.emptyBellCircle}>
            <MaterialIcons
              name="notifications-none"
              size={44}
              color={colors.primaryDark}
            />
          </View>
          <View style={styles.emptyCopy}>
            <Text style={[typography.headlineMd, styles.emptyHeadline]}>
              You&apos;re all caught up.
            </Text>
            <Text style={[typography.bodyMd, styles.emptySupporting]}>
              New messages, calls and updates will appear here.
            </Text>
          </View>
          <View style={styles.emptyBtnWrap}>
            <SoftButton
              label="Explore Vibelo"
              variant="primary"
              onPress={() => navigation.popToTop()}
            />
          </View>
          {previewEmpty ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => setPreviewEmpty(false)}
              style={styles.resetEmptyBtn}>
              <Text style={[typography.labelSm, styles.resetEmptyText]}>
                Show notifications
              </Text>
            </Pressable>
          ) : null}
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}>
          {osPermStatus !== RESULTS.GRANTED && osPermStatus !== RESULTS.LIMITED ? (
            <Pressable
              accessibilityRole="button"
              onPress={() =>
                osPermStatus === RESULTS.BLOCKED
                  ? setDeniedSheetOpen(true)
                  : navigation.navigate('NotificationPermission')
              }
              style={styles.permBanner}>
              <View style={styles.permBannerLeft}>
                <MaterialIcons
                  name="notifications-off"
                  size={20}
                  color={colors.onPrimaryLight}
                />
                <Text style={[typography.labelMd, styles.permBannerText]}>
                  Notifications are turned off
                </Text>
              </View>
              <Text style={[typography.labelSm, styles.permBannerCta]}>
                Turn on
              </Text>
            </Pressable>
          ) : null}

          <View style={styles.filterHeader}>
            <View style={styles.chipsRow}>
              <FilterChip
                label="All"
                active={filter === 'all'}
                onPress={() => setFilter('all')}
              />
              <FilterChip
                label="Unread"
                active={filter === 'unread'}
                onPress={() => setFilter('unread')}
              />
            </View>

            <Pressable
              accessibilityRole="button"
              onPress={() => setPreviewEmpty(true)}>
              <Text style={[typography.labelSm, styles.emptyLink]}>
                Empty state
              </Text>
            </Pressable>
          </View>

          {grouped.map(group => (
            <View key={group.bucket} style={styles.group}>
              <Text style={[typography.labelMd, styles.groupTitle]}>
                {group.bucket}
              </Text>
              <View style={styles.cardsList}>
                {group.items.map(item => (
                  <Pressable
                    key={item.id}
                    accessibilityRole="button"
                    accessibilityLabel={item.title}
                    onPress={() => openNotification(item)}
                    style={({ pressed }) => [
                      styles.card,
                      item.unread ? styles.cardUnread : styles.cardRead,
                      pressed && styles.cardPressed,
                    ]}>
                    {item.avatarUri ? (
                      <View style={styles.avatarWrap}>
                        <Image
                          source={{ uri: item.avatarUri }}
                          style={styles.avatar}
                          resizeMode="cover"
                        />
                        {item.isOnline ? <View style={styles.onlineDot} /> : null}
                      </View>
                    ) : (
                      <View style={styles.iconCircle}>
                        <MaterialIcons
                          name={item.iconName ?? 'notifications'}
                          size={20}
                          color={colors.onSurfaceSecondary}
                        />
                      </View>
                    )}

                    <View style={styles.cardCopy}>
                      <View style={styles.cardTopRow}>
                        <Text
                          numberOfLines={1}
                          style={[
                            typography.labelMd,
                            item.unread
                              ? styles.titleUnread
                              : styles.titleRead,
                          ]}>
                          {item.title}
                        </Text>
                        {item.unread ? <View style={styles.unreadDot} /> : null}
                      </View>
                      <Text
                        numberOfLines={2}
                        style={[
                          typography.bodySm,
                          item.unread ? styles.descUnread : styles.descRead,
                        ]}>
                        {item.description}
                      </Text>
                      <Text
                        style={[
                          typography.labelSm,
                          item.unread ? styles.timeUnread : styles.timeRead,
                        ]}>
                        {item.timestamp}
                      </Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            </View>
          ))}
        </ScrollView>
      )}

      <NotificationPermissionDeniedSheet
        visible={deniedSheetOpen}
        onClose={() => setDeniedSheetOpen(false)}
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
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  markReadBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  markReadText: {
    color: colors.onSurface,
  },
  content: {
    paddingHorizontal: space.pageMargin,
    paddingTop: space.md,
    paddingBottom: space.xl,
    gap: 20,
  },
  permBanner: {
    borderRadius: radii.xl,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: space.md,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  permBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  permBannerText: {
    color: colors.onPrimaryLight,
  },
  permBannerCta: {
    color: colors.onPrimaryLight,
    textDecorationLine: 'underline',
  },
  filterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  chipsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  emptyLink: {
    color: colors.onSurfaceVariant,
  },
  group: {
    gap: 10,
  },
  groupTitle: {
    color: colors.onSurfaceVariant,
  },
  cardsList: {
    gap: 8,
  },
  card: {
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  cardUnread: {
    backgroundColor: colors.primaryLight,
  },
  cardRead: {
    backgroundColor: colors.surfaceCard,
  },
  cardPressed: {
    opacity: 0.92,
  },
  avatarWrap: {
    position: 'relative',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
  },
  onlineDot: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.success,
    borderWidth: 2,
    borderColor: colors.surfaceCard,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardCopy: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  titleUnread: {
    color: colors.onPrimaryLight,
    flexShrink: 1,
  },
  titleRead: {
    color: colors.onSurface,
    flexShrink: 1,
  },
  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primaryDark,
  },
  descUnread: {
    color: colors.onPrimaryLight,
  },
  descRead: {
    color: colors.onSurfaceVariant,
  },
  timeUnread: {
    color: colors.onPrimaryLight,
    fontVariant: ['tabular-nums'],
    paddingTop: 2,
  },
  timeRead: {
    color: colors.onSurfaceVariant,
    fontVariant: ['tabular-nums'],
    paddingTop: 2,
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.pageMargin,
    gap: 20,
  },
  emptyBellCircle: {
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
    maxWidth: 240,
  },
  resetEmptyBtn: {
    paddingVertical: 8,
  },
  resetEmptyText: {
    color: colors.onSurfaceVariant,
    textDecorationLine: 'underline',
  },
});
