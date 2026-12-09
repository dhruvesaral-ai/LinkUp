import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { CallHistoryOptionsSheet } from '../../components/calls/CallHistoryOptionsSheet';
import { InsufficientCoinsSheet } from '../../components/chat/InsufficientCoinsSheet';
import { IconCircleButton } from '../../components/IconCircleButton';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { VerifiedBadge } from '../../components/VerifiedBadge';
import { VideoCallConfirmationSheet } from '../../components/video/VideoCallConfirmationSheet';
import { VoiceCallConfirmationSheet } from '../../components/voice/VoiceCallConfirmationSheet';
import { useCallsNotifications } from '../../context/CallsNotificationsContext';
import { useWallet } from '../../context/WalletContext';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';
import { launchVideoCallFlow } from '../../utils/videoCallLaunch';
import { launchVoiceCallFlow } from '../../utils/voiceCallLaunch';

type Props = NativeStackScreenProps<RootStackParamList, 'CallDetails'>;

/** Detailed receipt and metadata screen for a previous voice or video call. */
export function CallDetailsScreen({ navigation, route }: Props) {
  const { callHistory, findCallById, removeCallFromHistory } =
    useCallsNotifications();
  const { balance } = useWallet();
  const call = findCallById(route.params.callId) ?? callHistory[0];

  const [optionsOpen, setOptionsOpen] = useState(false);
  const [confirmMode, setConfirmMode] = useState<'voice' | 'video' | null>(
    null,
  );
  const [insufficientMode, setInsufficientMode] = useState<
    'voice' | 'video' | null
  >(null);

  if (!call) {
    return (
      <ScreenSafeArea
        edges={['top', 'bottom', 'left', 'right']}
        style={styles.screen}>
        <View style={styles.header}>
          <IconCircleButton
            icon="arrow-left"
            accessibilityLabel="Back to Calls"
            onPress={() => navigation.goBack()}
          />
          <Text style={[typography.headlineMd, styles.headerTitle]}>
            Call details
          </Text>
          <View style={styles.headerSpacer} />
        </View>
      </ScreenSafeArea>
    );
  }

  const isOnline = call.creator.status === 'online';
  const isCompleted = call.status === 'Completed';
  const isVideo = call.media === 'video';
  const callTypeLabel = `${
    call.status === 'Missed'
      ? 'Missed'
      : call.direction === 'outgoing'
      ? 'Outgoing'
      : 'Incoming'
  } ${isVideo ? 'video' : 'voice'} call`;

  const openChat = () => {
    navigation.navigate('ChatThread', {
      chatId: `chat-${call.creator.id}`,
      peerId: call.creator.id,
      peerName: call.creator.fullName,
      peerAvatarUri: call.creator.photos[0],
      peerVerified: call.creator.isVerified,
      peerStatus: call.creator.status,
      creatorId: call.creator.id,
      peerIsCreator: true,
    });
  };

  const openProfile = () => {
    navigation.navigate('CreatorProfile', {
      creatorId: call.creator.id,
      creator: call.creator,
    });
  };

  const startCall = (mode: 'voice' | 'video') => {
    setConfirmMode(null);
    const rate =
      mode === 'video'
        ? call.creator.rates.videoCoinsPerMin
        : call.creator.rates.voiceCoinsPerMin;
    if (balance < rate) {
      setInsufficientMode(mode);
      return;
    }
    if (mode === 'video') {
      launchVideoCallFlow(navigation, call.creator).catch(() => {});
    } else {
      launchVoiceCallFlow(navigation, call.creator).catch(() => {});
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
            accessibilityLabel="Back to Calls"
            onPress={() => navigation.goBack()}
          />
          <Text style={[typography.headlineMd, styles.headerTitle]}>
            Call details
          </Text>
        </View>

        <IconCircleButton
          icon="more-horizontal"
          accessibilityLabel="More options"
          onPress={() => setOptionsOpen(true)}
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <View style={styles.avatarWrap}>
            <Image
              source={{ uri: call.creator.photos[0] }}
              style={styles.avatar}
              resizeMode="cover"
            />
            {isOnline ? <View style={styles.onlineDot} /> : null}
          </View>

          <View style={styles.identity}>
            <View style={styles.nameRow}>
              <Text style={[typography.headlineMd, styles.name]}>
                {call.creator.fullName}
              </Text>
              {call.creator.isVerified ? <VerifiedBadge size={18} /> : null}
            </View>
            <View
              style={[
                styles.availabilityPill,
                isOnline ? styles.availOnline : styles.availMuted,
              ]}>
              <Text
                style={[
                  typography.labelSm,
                  isOnline ? styles.availOnlineText : styles.availMutedText,
                ]}>
                {isOnline
                  ? 'Online now'
                  : call.creator.status === 'on_call'
                  ? 'On call'
                  : 'Offline'}
              </Text>
            </View>
          </View>

          <View style={styles.actionsGrid}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Call Again"
              onPress={() => setConfirmMode(call.media)}
              style={({ pressed }) => [
                styles.actionTilePrimary,
                pressed && styles.actionTilePrimaryPressed,
              ]}>
              <MaterialIcons
                name={isVideo ? 'videocam' : 'call'}
                size={20}
                color={colors.onPrimary}
              />
              <Text style={[typography.labelSm, styles.actionPrimaryText]}>
                Call Again
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Send Message"
              onPress={openChat}
              style={({ pressed }) => [
                styles.actionTileNeutral,
                pressed && styles.actionTileNeutralPressed,
              ]}>
              <MaterialIcons
                name="chat-bubble"
                size={20}
                color={colors.onSurfaceSecondary}
              />
              <Text style={[typography.labelSm, styles.actionNeutralText]}>
                Send Message
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="View Profile"
              onPress={openProfile}
              style={({ pressed }) => [
                styles.actionTileNeutral,
                pressed && styles.actionTileNeutralPressed,
              ]}>
              <MaterialIcons
                name="person"
                size={20}
                color={colors.onSurfaceSecondary}
              />
              <Text style={[typography.labelSm, styles.actionNeutralText]}>
                View Profile
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.metaCard}>
          <View style={[styles.metaRow, styles.metaBorder]}>
            <Text style={[typography.bodyMd, styles.metaLabel]}>Call type</Text>
            <View style={styles.metaValueRow}>
              <MaterialIcons
                name={isVideo ? 'videocam' : 'call'}
                size={18}
                color={colors.onSurface}
              />
              <Text style={[typography.labelMd, styles.metaValue]}>
                {callTypeLabel}
              </Text>
            </View>
          </View>

          <View style={[styles.metaRow, styles.metaBorder]}>
            <Text style={[typography.bodyMd, styles.metaLabel]}>
              Call status
            </Text>
            <View
              style={[
                styles.statusBadge,
                isCompleted ? styles.statusSuccess : styles.statusMissed,
              ]}>
              <Text
                style={[
                  typography.labelSm,
                  isCompleted
                    ? styles.statusSuccessText
                    : styles.statusMissedText,
                ]}>
                {call.status}
              </Text>
            </View>
          </View>

          <View style={[styles.metaRow, styles.metaBorder]}>
            <Text style={[typography.bodyMd, styles.metaLabel]}>
              Date &amp; time
            </Text>
            <Text style={[typography.labelMd, styles.metaValue]}>
              {call.dateLabel}
            </Text>
          </View>

          <View style={[styles.metaRow, styles.metaBorder]}>
            <Text style={[typography.bodyMd, styles.metaLabel]}>
              Total duration
            </Text>
            <Text style={[typography.labelMd, styles.metaValue]}>
              {call.durationFull}
            </Text>
          </View>

          <View style={[styles.metaRow, styles.metaBorder]}>
            <Text style={[typography.bodyMd, styles.metaLabel]}>
              Calling rate
            </Text>
            <Text style={[typography.labelMd, styles.metaValue]}>
              {call.ratePerMin} coins/minute
            </Text>
          </View>

          <View
            style={[
              styles.metaRow,
              call.transactionId ? styles.metaBorder : undefined,
            ]}>
            <Text style={[typography.bodyMd, styles.metaLabel]}>
              Total coins spent
            </Text>
            <Text style={[typography.labelMd, styles.metaValue]}>
              {call.coinsSpent} coins
            </Text>
          </View>

          {call.transactionId ? (
            <View style={styles.metaRow}>
              <Text style={[typography.bodyMd, styles.metaLabel]}>
                Transaction reference
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  navigation.navigate('TransactionDetails', {
                    transactionId: call.transactionId ?? 'VBL-TXN-90412',
                  })
                }>
                <Text style={[typography.labelMd, styles.txnLink]}>
                  {call.transactionId}
                </Text>
              </Pressable>
            </View>
          ) : null}
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Report an Issue"
          onPress={() =>
            navigation.navigate('PaymentSupport', {
              selectedTransactionId: call.transactionId,
            })
          }
          style={({ pressed }) => [
            styles.reportBtn,
            pressed && styles.reportBtnPressed,
          ]}>
          <MaterialIcons name="flag" size={20} color={colors.onSurface} />
          <Text style={[typography.labelLg, styles.reportText]}>
            Report an Issue
          </Text>
        </Pressable>
      </ScrollView>

      <CallHistoryOptionsSheet
        visible={optionsOpen}
        call={call}
        onViewProfile={() => {
          setOptionsOpen(false);
          openProfile();
        }}
        onSendMessage={() => {
          setOptionsOpen(false);
          openChat();
        }}
        onStartVoiceCall={() => {
          setOptionsOpen(false);
          setConfirmMode('voice');
        }}
        onStartVideoCall={() => {
          setOptionsOpen(false);
          setConfirmMode('video');
        }}
        onViewCallDetails={() => setOptionsOpen(false)}
        onRemoveFromHistory={() => {
          setOptionsOpen(false);
          removeCallFromHistory(call.id);
          navigation.goBack();
        }}
        onReportIssue={() => {
          setOptionsOpen(false);
          navigation.navigate('PaymentSupport', {
            selectedTransactionId: call.transactionId,
          });
        }}
        onClose={() => setOptionsOpen(false)}
      />

      <VoiceCallConfirmationSheet
        visible={confirmMode === 'voice'}
        creator={call.creator}
        balance={balance}
        onStartCall={() => startCall('voice')}
        onCancel={() => setConfirmMode(null)}
      />

      <VideoCallConfirmationSheet
        visible={confirmMode === 'video'}
        creator={call.creator}
        balance={balance}
        onStartCall={() => startCall('video')}
        onCancel={() => setConfirmMode(null)}
      />

      <InsufficientCoinsSheet
        visible={insufficientMode !== null}
        currentBalance={balance}
        requiredCoins={
          insufficientMode === 'video'
            ? call.creator.rates.videoCoinsPerMin
            : call.creator.rates.voiceCoinsPerMin
        }
        context={insufficientMode ?? 'voice'}
        onRecharge={() => {
          setInsufficientMode(null);
          navigation.navigate('BuyCoins', { returnOrigin: 'call' });
        }}
        onCancel={() => setInsufficientMode(null)}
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
  headerSpacer: {
    width: 40,
  },
  content: {
    paddingHorizontal: space.pageMargin,
    paddingTop: space.lg,
    paddingBottom: space.xl,
    gap: space.section,
  },
  heroCard: {
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
    alignItems: 'center',
    gap: 12,
  },
  avatarWrap: {
    position: 'relative',
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceSecondary,
  },
  onlineDot: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.success,
    borderWidth: 2,
    borderColor: colors.surfaceCard,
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
  availabilityPill: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  availOnline: {
    backgroundColor: colors.success,
  },
  availMuted: {
    backgroundColor: colors.surfaceSecondary,
  },
  availOnlineText: {
    color: colors.onSuccess,
  },
  availMutedText: {
    color: colors.onSurfaceSecondary,
  },
  actionsGrid: {
    width: '100%',
    flexDirection: 'row',
    gap: 8,
    paddingTop: 6,
  },
  actionTilePrimary: {
    flex: 1,
    borderRadius: radii.xl,
    backgroundColor: colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  actionTilePrimaryPressed: {
    backgroundColor: colors.primaryDark,
  },
  actionPrimaryText: {
    color: colors.onPrimary,
  },
  actionTileNeutral: {
    flex: 1,
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceSecondary,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  actionTileNeutralPressed: {
    backgroundColor: colors.border,
  },
  actionNeutralText: {
    color: colors.onSurfaceSecondary,
  },
  metaCard: {
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  metaRow: {
    paddingHorizontal: space.md,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  metaBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  metaLabel: {
    color: colors.onSurfaceVariant,
  },
  metaValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaValue: {
    color: colors.onSurface,
    fontVariant: ['tabular-nums'],
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: radii.pill,
  },
  statusSuccess: {
    backgroundColor: colors.success,
  },
  statusMissed: {
    backgroundColor: colors.error,
  },
  statusSuccessText: {
    color: colors.onSuccess,
  },
  statusMissedText: {
    color: colors.onError,
  },
  txnLink: {
    color: colors.onSurface,
    textDecorationLine: 'underline',
    fontVariant: ['tabular-nums'],
  },
  reportBtn: {
    width: '100%',
    minHeight: 52,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: space.lg,
    paddingVertical: 12,
  },
  reportBtnPressed: {
    backgroundColor: colors.surfaceSecondary,
  },
  reportText: {
    color: colors.onSurface,
  },
});
