import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { BlockConfirmationSheet } from '../components/chat/BlockConfirmationSheet';
import { ChatOptionsSheet } from '../components/chat/ChatOptionsSheet';
import { FirstPaidMessageSheet } from '../components/chat/FirstPaidMessageSheet';
import { InsufficientCoinsSheet } from '../components/chat/InsufficientCoinsSheet';
import { PhotoAttachmentSheet } from '../components/chat/PhotoAttachmentSheet';
import { CreatorVerificationSheet } from '../components/safety/CreatorVerificationSheet';
import { ReportCreatorSheet } from '../components/safety/ReportCreatorSheet';
import { VideoCallConfirmationSheet } from '../components/video/VideoCallConfirmationSheet';
import { VoiceCallConfirmationSheet } from '../components/voice/VoiceCallConfirmationSheet';
import { CoinBalancePill } from '../components/CoinBalancePill';
import { IconCircleButton } from '../components/IconCircleButton';
import { ScreenSafeArea } from '../components/ScreenSafeArea';
import { VerifiedBadge } from '../components/VerifiedBadge';
import { useChatContext } from '../context/ChatContext';
import { useProfileSettings } from '../context/ProfileSettingsContext';
import { useWallet } from '../context/WalletContext';
import { findMockCreator } from '../data/mockCreators';
import {
  applyPlatformRates,
  usePublishedPlan,
} from '../hooks/usePricingCatalog';
import type { RootStackParamList } from '../navigation/types';
import { colors, radii, space, typography } from '../theme/tokens';
import { pickProfilePhoto, takeProfilePhoto } from '../utils/profileMedia';
import { launchVideoCallFlow } from '../utils/videoCallLaunch';
import { launchVoiceCallFlow } from '../utils/voiceCallLaunch';

type Props = NativeStackScreenProps<RootStackParamList, 'ChatThread'>;

export function ChatThreadScreen({ navigation, route }: Props) {
  const {
    chatId: rawChatId,
    peerId,
    peerName,
    peerAvatarUri,
    peerVerified,
    peerStatus,
  } = route.params;
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const { balance } = useWallet();
  const { blockCreatorAccount } = useProfileSettings();
  const {
    conversations,
    messagesByChat,
    sendTextMessage,
    retryFailedMessage,
    markThreadRead,
    toggleMuteThread,
    clearThreadMessages,
    blockCreator,
    ensureConversationForCreator,
  } = useChatContext();

  const {
    data: plan,
    failed: ratesFailed,
    retry: retryRates,
  } = usePublishedPlan();
  const creator = applyPlatformRates(findMockCreator(peerId, peerName), plan);
  const chatId = rawChatId || `chat-${creator.id}`;
  const conversation = useMemo(
    () => conversations.find(item => item.id === chatId),
    [chatId, conversations],
  );

  useEffect(() => {
    markThreadRead(chatId);
  }, [chatId, markThreadRead]);

  const displayName = peerName || conversation?.peerName || creator.fullName;
  const avatarUri =
    peerAvatarUri ?? conversation?.peerAvatarUri ?? creator.photos[0];
  const isVerified =
    peerVerified ?? conversation?.peerVerified ?? creator.isVerified;
  const status = peerStatus ?? conversation?.peerStatus ?? creator.status;
  const isOffline = status === 'offline';

  const messages = useMemo(
    () =>
      messagesByChat[chatId] ?? [
        {
          id: 'welcome-1',
          sender: 'creator' as const,
          text: "Hey! Glad you stopped by. How's your day going?",
          timeLabel: 'Just now',
        },
      ],
    [chatId, messagesByChat],
  );

  const [draft, setDraft] = useState('');
  const [focused, setFocused] = useState(false);
  const [pendingFirstMessage, setPendingFirstMessage] = useState<string | null>(
    null,
  );
  const [attachSheetOpen, setAttachSheetOpen] = useState(false);
  const [insufficientOpen, setInsufficientOpen] = useState(false);
  const [insufficientContext, setInsufficientContext] = useState<
    'message' | 'voice' | 'video'
  >('message');
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [blockOpen, setBlockOpen] = useState(false);
  const [reportSheetOpen, setReportSheetOpen] = useState(false);
  const [verifySheetOpen, setVerifySheetOpen] = useState(false);
  const [voiceConfirmOpen, setVoiceConfirmOpen] = useState(false);
  const [videoConfirmOpen, setVideoConfirmOpen] = useState(false);

  const startVoiceCall = () => {
    setVoiceConfirmOpen(false);
    if (!plan) return;
    if (balance < creator.rates.voiceCoinsPerMin) {
      setInsufficientContext('voice');
      setInsufficientOpen(true);
      return;
    }
    launchVoiceCallFlow(navigation, creator, displayName).catch(() => {});
  };

  const startVideoCall = () => {
    setVideoConfirmOpen(false);
    if (!plan) return;
    if (balance < creator.rates.videoCoinsPerMin) {
      setInsufficientContext('video');
      setInsufficientOpen(true);
      return;
    }
    launchVideoCallFlow(navigation, creator, displayName).catch(() => {});
  };

  const dispatchMessage = (text: string) => {
    if (!plan) return;
    ensureConversationForCreator(creator.id);
    const result = sendTextMessage(chatId, text, creator.rates.chatCoins);
    if (!result.ok) {
      setInsufficientContext('message');
      setInsufficientOpen(true);
      return;
    }
    setDraft('');
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 40);
  };

  const handleSendPress = () => {
    const text = draft.trim();
    if (!text || !plan) return;

    if (balance < creator.rates.chatCoins) {
      setInsufficientOpen(true);
      return;
    }

    if (conversation && !conversation.hasSentPaidMessage) {
      setPendingFirstMessage(text);
      return;
    }

    dispatchMessage(text);
  };

  const handlePhotoChoice = async (source: 'camera' | 'gallery') => {
    setAttachSheetOpen(false);
    if (!plan) return;
    const uri =
      source === 'camera' ? await takeProfilePhoto() : await pickProfilePhoto();
    if (!uri) return;
    ensureConversationForCreator(creator.id);
    navigation.navigate('SendPhotoPreview', {
      chatId,
      peerId: creator.id,
      peerName: displayName,
      photoUri: uri,
      photoCoins: creator.rates.photoCoins,
    });
  };

  const openProfile = () => {
    navigation.navigate('CreatorProfile', {
      creatorId: creator.id,
      creator: { ...creator, status },
    });
  };

  return (
    <ScreenSafeArea edges={['top', 'left', 'right']} style={styles.screen}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <IconCircleButton
              icon="arrow-left"
              accessibilityLabel="Back to Chats"
              onPress={() => navigation.goBack()}
            />

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`View ${displayName} profile`}
              onPress={openProfile}
              style={styles.peerIdentity}
            >
              <View style={styles.avatarWrap}>
                <Image
                  source={{ uri: avatarUri }}
                  style={styles.avatar}
                  resizeMode="cover"
                />
                {!isOffline ? (
                  <View
                    style={[
                      styles.onlineDot,
                      {
                        backgroundColor:
                          status === 'online'
                            ? colors.success
                            : colors.primaryDark,
                      },
                    ]}
                  />
                ) : null}
              </View>

              <View style={styles.peerMeta}>
                <View style={styles.peerNameRow}>
                  <Text
                    numberOfLines={1}
                    style={[typography.labelLg, styles.peerName]}
                  >
                    {displayName}
                  </Text>
                  {isVerified ? (
                    <VerifiedBadge
                      size={16}
                      onPress={() => setVerifySheetOpen(true)}
                    />
                  ) : null}
                </View>
                <Text style={[typography.bodySm, styles.peerStatus]}>
                  {status === 'online'
                    ? 'Online'
                    : status === 'on_call'
                    ? 'On call'
                    : 'Offline · Replies later'}
                </Text>
              </View>
            </Pressable>
          </View>

          <View style={styles.headerRight}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                isOffline
                  ? 'Voice call unavailable while offline'
                  : `Voice call ${creator.firstName}`
              }
              disabled={isOffline || !plan}
              onPress={() => setVoiceConfirmOpen(true)}
              style={[
                styles.headerAction,
                isOffline && styles.headerActionDisabled,
              ]}
            >
              <Feather
                name="phone"
                size={20}
                color={isOffline ? colors.muted : colors.onSurface}
              />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                isOffline
                  ? 'Video call unavailable while offline'
                  : `Video call ${creator.firstName}`
              }
              disabled={isOffline || !plan}
              onPress={() => setVideoConfirmOpen(true)}
              style={[
                styles.headerAction,
                isOffline && styles.headerActionDisabled,
              ]}
            >
              <Feather
                name="video"
                size={20}
                color={isOffline ? colors.muted : colors.onSurface}
              />
            </Pressable>

            <IconCircleButton
              icon="more-vertical"
              bordered={false}
              accessibilityLabel="Chat options"
              onPress={() => setOptionsOpen(true)}
            />
          </View>
        </View>

        {isOffline ? (
          <View style={styles.offlineBanner}>
            <Feather name="clock" size={18} color={colors.onPrimaryLight} />
            <Text style={[typography.bodySm, styles.offlineBannerText]}>
              {creator.firstName} is currently offline. Paid messages are
              delivered right away and they&apos;ll reply when back online.
            </Text>
          </View>
        ) : null}

        <ScrollView
          ref={scrollRef}
          style={styles.messagesList}
          contentContainerStyle={styles.messagesContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.dateSeparatorWrap}>
            <View style={styles.dateSeparator}>
              <Text style={[typography.labelSm, styles.dateSeparatorText]}>
                Today
              </Text>
            </View>
          </View>

          {messages.map(item => {
            const isUser = item.sender === 'user';

            if (item.photoUri) {
              const bubbleStyle = isUser
                ? styles.photoBubbleOutgoing
                : styles.photoBubble;
              return (
                <View
                  key={item.id}
                  style={isUser ? styles.outgoingRow : styles.incomingRow}
                >
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="View photo full screen"
                    onPress={() =>
                      navigation.navigate('ReceivedPhotoViewer', {
                        senderName: isUser ? 'You' : displayName,
                        senderAvatarUri: avatarUri,
                        senderVerified: !isUser && isVerified,
                        photoUri: item.photoUri!,
                        timestamp: `Today, ${item.timeLabel}`,
                        caption: item.text,
                      })
                    }
                    style={bubbleStyle}
                  >
                    <Image
                      source={{ uri: item.photoUri }}
                      style={styles.bubblePhoto}
                      resizeMode="cover"
                    />
                    <View style={styles.photoCaptionWrap}>
                      {item.text ? (
                        <Text
                          style={[
                            typography.bodyMd,
                            isUser ? styles.outgoingText : styles.incomingText,
                          ]}
                        >
                          {item.text}
                        </Text>
                      ) : null}
                      <Text
                        style={[
                          typography.bodySm,
                          isUser ? styles.outgoingTime : styles.incomingTime,
                        ]}
                      >
                        {item.timeLabel}
                      </Text>
                    </View>
                  </Pressable>
                </View>
              );
            }

            if (isUser && item.failed) {
              return (
                <View key={item.id} style={styles.failedGroup}>
                  <View style={styles.failedRow}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Retry sending message"
                      onPress={() => retryFailedMessage(chatId, item.id)}
                      style={styles.failedIconBtn}
                    >
                      <MaterialIcons
                        name="priority-high"
                        size={18}
                        color={colors.onError}
                      />
                    </Pressable>
                    <View style={styles.failedBubble}>
                      <Text style={[typography.bodyMd, styles.failedText]}>
                        {item.text}
                      </Text>
                      <Text style={[typography.bodySm, styles.failedTime]}>
                        {item.timeLabel}
                      </Text>
                    </View>
                  </View>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Not sent. Tap to retry. No coins charged."
                    onPress={() => retryFailedMessage(chatId, item.id)}
                    style={styles.retryPill}
                  >
                    <MaterialIcons
                      name="refresh"
                      size={14}
                      color={colors.onError}
                    />
                    <Text style={[typography.labelSm, styles.retryPillText]}>
                      Not sent · Tap to retry (No coins charged)
                    </Text>
                  </Pressable>
                </View>
              );
            }

            if (isUser) {
              return (
                <View key={item.id} style={styles.outgoingRow}>
                  <View style={styles.outgoingBubble}>
                    <Text style={[typography.bodyMd, styles.outgoingText]}>
                      {item.text}
                    </Text>
                    <View style={styles.outgoingMeta}>
                      <Text style={[typography.bodySm, styles.outgoingTime]}>
                        {item.timeLabel}
                      </Text>
                      <MaterialIcons
                        name={item.read ? 'done-all' : 'done'}
                        size={15}
                        color={colors.onPrimary}
                      />
                    </View>
                  </View>
                </View>
              );
            }

            return (
              <View key={item.id} style={styles.incomingRow}>
                <View style={styles.incomingBubble}>
                  <Text style={[typography.bodyMd, styles.incomingText]}>
                    {item.text}
                  </Text>
                  <Text style={[typography.bodySm, styles.incomingTime]}>
                    {item.timeLabel}
                  </Text>
                </View>
              </View>
            );
          })}

          {conversation?.showTypingIndicator && !isOffline ? (
            <View style={styles.typingWrap}>
              <View style={styles.typingPill}>
                <View style={styles.typingDot} />
                <View style={styles.typingDot} />
                <View style={styles.typingDot} />
                <Text style={[typography.bodySm, styles.typingLabel]}>
                  {creator.firstName} is typing
                </Text>
              </View>
            </View>
          ) : null}
        </ScrollView>

        <View
          style={[
            styles.footer,
            { paddingBottom: Math.max(insets.bottom, 12) },
          ]}
        >
          <View style={styles.costBar}>
            <Text
              style={[typography.bodySm, styles.costText]}
              onPress={ratesFailed ? retryRates : undefined}
            >
              {plan
                ? `${creator.rates.chatCoins} coins/msg · Photo ${creator.rates.photoCoins} coins`
                : ratesFailed
                ? 'Couldn’t load rates. Tap to retry.'
                : plan === null
                ? 'Rates haven’t been published yet.'
                : 'Loading rates…'}
            </Text>
            <CoinBalancePill
              variant="compact"
              balance={balance}
              onPress={() => navigation.navigate('MyWallet')}
            />
          </View>

          <View style={styles.composerRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                plan
                  ? `Attach photo (${creator.rates.photoCoins} coins)`
                  : 'Attach photo'
              }
              disabled={!plan}
              onPress={() => setAttachSheetOpen(true)}
              style={({ pressed }) => [
                styles.attachBtn,
                pressed && styles.attachBtnPressed,
              ]}
            >
              <Feather name="camera" size={22} color={colors.onSurface} />
            </Pressable>

            <TextInput
              value={draft}
              onChangeText={setDraft}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder={
                isOffline
                  ? `Leave a message for ${creator.firstName}...`
                  : `Message ${creator.firstName}...`
              }
              placeholderTextColor={colors.muted}
              returnKeyType="send"
              onSubmitEditing={handleSendPress}
              style={[styles.input, focused && styles.inputFocused]}
            />

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                plan
                  ? `Send message (${creator.rates.chatCoins} coins)`
                  : 'Send message'
              }
              disabled={!plan}
              onPress={handleSendPress}
              style={({ pressed }) => [
                styles.sendBtn,
                pressed && styles.sendBtnPressed,
              ]}
            >
              <Feather name="send" size={20} color={colors.onPrimary} />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>

      <FirstPaidMessageSheet
        visible={pendingFirstMessage !== null}
        creatorName={displayName}
        creatorAvatarUri={avatarUri}
        creatorVerified={isVerified}
        priceCoins={creator.rates.chatCoins}
        balance={balance}
        onConfirm={() => {
          const text = pendingFirstMessage;
          setPendingFirstMessage(null);
          if (text) dispatchMessage(text);
        }}
        onCancel={() => setPendingFirstMessage(null)}
      />

      <PhotoAttachmentSheet
        visible={attachSheetOpen}
        photoCost={creator.rates.photoCoins}
        onTakePhoto={() => {
          void handlePhotoChoice('camera');
        }}
        onChooseGallery={() => {
          void handlePhotoChoice('gallery');
        }}
        onCancel={() => setAttachSheetOpen(false)}
      />

      <InsufficientCoinsSheet
        visible={insufficientOpen}
        currentBalance={balance}
        requiredCoins={
          insufficientContext === 'video'
            ? creator.rates.videoCoinsPerMin
            : insufficientContext === 'voice'
            ? creator.rates.voiceCoinsPerMin
            : creator.rates.chatCoins
        }
        context={insufficientContext}
        onRecharge={() => {
          setInsufficientOpen(false);
          navigation.navigate('BuyCoins', { returnOrigin: 'chat' });
        }}
        onCancel={() => setInsufficientOpen(false)}
      />

      <ChatOptionsSheet
        visible={optionsOpen}
        muted={Boolean(conversation?.muted)}
        onViewProfile={() => {
          setOptionsOpen(false);
          openProfile();
        }}
        onToggleMute={() => {
          setOptionsOpen(false);
          toggleMuteThread(chatId);
        }}
        onClearConversation={() => {
          setOptionsOpen(false);
          clearThreadMessages(chatId);
        }}
        onBlockCreator={() => {
          setOptionsOpen(false);
          setBlockOpen(true);
        }}
        onReportCreator={() => {
          setOptionsOpen(false);
          setReportSheetOpen(true);
        }}
        onCancel={() => setOptionsOpen(false)}
      />

      <BlockConfirmationSheet
        visible={blockOpen}
        creatorName={displayName}
        creatorAvatarUri={avatarUri}
        onConfirmBlock={() => {
          setBlockOpen(false);
          blockCreator(chatId);
          blockCreatorAccount(creator);
          navigation.goBack();
        }}
        onCancel={() => setBlockOpen(false)}
      />

      <ReportCreatorSheet
        visible={reportSheetOpen}
        creatorName={displayName}
        creatorAvatarUri={avatarUri}
        onContinue={category => {
          setReportSheetOpen(false);
          navigation.navigate('ReportDetails', {
            creatorId: creator.id,
            creatorName: displayName,
            creatorAvatarUri: avatarUri,
            category,
            relatedSession: 'Private chat',
          });
        }}
        onClose={() => setReportSheetOpen(false)}
      />

      <CreatorVerificationSheet
        visible={verifySheetOpen}
        onVisitSafetyCentre={() => {
          setVerifySheetOpen(false);
          navigation.navigate('SafetyCentre');
        }}
        onClose={() => setVerifySheetOpen(false)}
      />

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
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surface,
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: colors.surfaceCard,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minWidth: 0,
  },
  peerIdentity: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minWidth: 0,
  },
  avatarWrap: {
    position: 'relative',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  onlineDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.surfaceCard,
  },
  peerMeta: {
    flex: 1,
    minWidth: 0,
  },
  peerNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
  },
  peerName: {
    color: colors.onSurface,
    flexShrink: 1,
  },
  peerStatus: {
    color: colors.onSurfaceVariant,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
  },
  headerAction: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerActionDisabled: {
    opacity: 0.4,
  },
  offlineBanner: {
    backgroundColor: colors.primaryLight,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: space.pageMargin,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  offlineBannerText: {
    flex: 1,
    color: colors.onPrimaryLight,
  },
  messagesList: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  messagesContent: {
    paddingHorizontal: space.pageMargin,
    paddingVertical: space.md,
    gap: 12,
  },
  dateSeparatorWrap: {
    alignItems: 'center',
    marginVertical: space.xs,
  },
  dateSeparator: {
    paddingHorizontal: 12,
    paddingVertical: space.xs,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSecondary,
  },
  dateSeparatorText: {
    color: colors.onSurfaceSecondary,
  },
  incomingRow: {
    alignSelf: 'flex-start',
    maxWidth: '82%',
  },
  incomingBubble: {
    borderRadius: radii.xl,
    borderBottomLeftRadius: radii.sm,
    backgroundColor: colors.surfaceSecondary,
    paddingHorizontal: space.md,
    paddingVertical: 10,
    gap: space.xs,
  },
  incomingText: {
    color: colors.onSurfaceSecondary,
  },
  incomingTime: {
    color: colors.onSurfaceSecondary,
    alignSelf: 'flex-end',
    fontVariant: ['tabular-nums'],
  },
  outgoingRow: {
    alignSelf: 'flex-end',
    maxWidth: '82%',
  },
  outgoingBubble: {
    borderRadius: radii.xl,
    borderBottomRightRadius: radii.sm,
    backgroundColor: colors.primary,
    paddingHorizontal: space.md,
    paddingVertical: 10,
    gap: space.xs,
  },
  outgoingText: {
    color: colors.onPrimary,
  },
  outgoingMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: space.xs,
  },
  outgoingTime: {
    color: colors.onPrimary,
    fontVariant: ['tabular-nums'],
  },
  photoBubble: {
    borderRadius: radii.xl,
    borderBottomLeftRadius: radii.sm,
    backgroundColor: colors.surfaceSecondary,
    padding: 6,
    gap: 6,
  },
  photoBubbleOutgoing: {
    borderRadius: radii.xl,
    borderBottomRightRadius: radii.sm,
    backgroundColor: colors.primary,
    padding: 6,
    gap: 6,
  },
  bubblePhoto: {
    width: 224,
    height: 160,
    borderRadius: radii.md,
  },
  photoCaptionWrap: {
    paddingHorizontal: 10,
    paddingBottom: space.xs,
    gap: space.xs,
  },
  failedGroup: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
    maxWidth: '82%',
    gap: 6,
  },
  failedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  failedIconBtn: {
    width: 32,
    height: 32,
    borderRadius: radii.pill,
    backgroundColor: colors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  failedBubble: {
    borderRadius: radii.xl,
    borderBottomRightRadius: radii.sm,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.error,
    paddingHorizontal: space.md,
    paddingVertical: 10,
    gap: space.xs,
    flexShrink: 1,
  },
  failedText: {
    color: colors.onPrimaryLight,
  },
  failedTime: {
    color: colors.onPrimaryLight,
    alignSelf: 'flex-end',
    fontVariant: ['tabular-nums'],
  },
  retryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: space.xs,
    borderRadius: radii.pill,
    backgroundColor: colors.error,
  },
  retryPillText: {
    color: colors.onError,
  },
  typingWrap: {
    alignSelf: 'flex-start',
    maxWidth: '65%',
  },
  typingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: space.sm,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSecondary,
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.onSurfaceSecondary,
  },
  typingLabel: {
    color: colors.onSurfaceSecondary,
    marginLeft: 2,
  },
  footer: {
    backgroundColor: colors.surfaceCard,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: space.pageMargin,
    paddingTop: 10,
    gap: space.sm,
  },
  costBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    paddingHorizontal: space.xs,
  },
  costText: {
    color: colors.onSurfaceVariant,
    fontVariant: ['tabular-nums'],
  },
  composerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  attachBtn: {
    width: 48,
    height: 48,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  attachBtnPressed: {
    backgroundColor: colors.primaryLight,
  },
  input: {
    flex: 1,
    minHeight: 48,
    paddingHorizontal: space.md,
    paddingVertical: 10,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.onSurface,
    ...typography.bodyMd,
  },
  inputFocused: {
    backgroundColor: colors.surfaceCard,
    borderColor: colors.primaryDark,
  },
  sendBtn: {
    width: 48,
    height: 48,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnPressed: {
    backgroundColor: colors.primaryDark,
  },
});
