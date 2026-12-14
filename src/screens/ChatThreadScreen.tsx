import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  Alert,
  Pressable,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { CoinBalancePill } from '../components/CoinBalancePill';
import { ChatOptionsSheet } from '../components/chat/ChatOptionsSheet';
import { FirstPaidMessageSheet } from '../components/chat/FirstPaidMessageSheet';
import { InsufficientCoinsSheet } from '../components/chat/InsufficientCoinsSheet';
import { PhotoAttachmentSheet } from '../components/chat/PhotoAttachmentSheet';
import { CreatorVerificationSheet } from '../components/safety/CreatorVerificationSheet';
import { VoiceCallConfirmationSheet } from '../components/voice/VoiceCallConfirmationSheet';
import type { DiscoverCreator } from '../data/mockCreators';
import { applyPlatformRates } from '../hooks/usePricingCatalog';
import { accountService } from '../services/account.service';
import { authService } from '../services/auth.service';
import { pricingService } from '../services/pricing.service';
import { toCreatorProfile } from '../utils/discoveryCreator';
import { pickProfilePhoto, takeProfilePhoto } from '../utils/profileMedia';
import { launchVoiceCallFlow } from '../utils/voiceCallLaunch';
import { launchVideoCallFlow } from '../utils/videoCallLaunch';
import { IconCircleButton } from '../components/IconCircleButton';
import { ScreenSafeArea } from '../components/ScreenSafeArea';
import { SoftButton } from '../components/SoftButton';
import { StatusPill } from '../components/StatusPill';
import { VerifiedBadge } from '../components/VerifiedBadge';
import { ScreenSkeleton } from '../components/system/ScreenSkeletons';
import { useWallet } from '../context/WalletContext';
import type { CallMediaMode, RootStackParamList } from '../navigation/types';
import { ApiError } from '../services/api-method';
import {
  chatService,
  createClientMessageId,
  type ChatAccess,
  type Message,
} from '../services/chat.service';
import { colors, radii, space, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'ChatThread'>;
const disconnectedSyncDelay = 30_000;
const uuid = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;

function mergeMessages(current: Message[], incoming: Message[]) {
  return [
    ...new Map(
      [...current, ...incoming].map(message => [message.id, message]),
    ).values(),
  ].sort((a, b) => b.sequence - a.sequence);
}

export function ChatThreadScreen({ route, navigation }: Props) {
  const {
    chatId,
    peerId,
    peerName,
    peerAvatarUri,
    peerVerified,
    peerStatus,
    peerIsCreator,
  } = route.params;
  const { balance, refresh: refreshWallet } = useWallet();
  const [loadingCall, setLoadingCall] = useState(false);
  const [callTarget, setCallTarget] = useState<{
    creator: DiscoverCreator;
    mode: CallMediaMode;
  }>();
  const [callShortfall, setCallShortfall] = useState<{
    rate: number;
    mode: CallMediaMode;
  }>();
  const callButtonDisabled =
    loadingCall || peerIsCreator === false || !uuid.test(peerId);
  const [photoToken, setPhotoToken] = useState<string>();
  const [photoDraft, setPhotoDraft] = useState<{
    uri: string;
    id: string;
    price?: number;
  }>();
  const [photoShortfall, setPhotoShortfall] = useState<number>();
  const pickingPhoto = useRef(false);
  const pendingPicker = useRef<'camera' | 'gallery' | undefined>(undefined);
  const [quotedFirstPrice, setQuotedFirstPrice] = useState<number>();
  const [insufficientOpen, setInsufficientOpen] = useState(false);
  const [attachmentsOpen, setAttachmentsOpen] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [verificationOpen, setVerificationOpen] = useState(false);
  const [openingProfile, setOpeningProfile] = useState(false);
  const [thread, setThread] = useState<ChatAccess & { id: string }>();
  const [messages, setMessages] = useState<Message[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const sendingRef = useRef(false);
  const [revision, setRevision] = useState(0);
  const pending = useRef<{ id: string; text: string; price: number } | null>(
    null,
  );

  useFocusEffect(
    useCallback(() => {
      let focused = true;
      let active = false;
      let connected = false;
      let closeSocket: (() => void) | undefined;
      let timer: ReturnType<typeof setTimeout> | undefined;
      let id = chatId && uuid.test(chatId) ? chatId : undefined;
      let checkpoint: Message | undefined;
      let initialized = false;
      let syncing = false;
      let syncAgain = false;

      function scheduleSync() {
        if (!focused || !active || timer) return;
        timer = setTimeout(() => {
          timer = undefined;
          void sync();
        }, disconnectedSyncDelay);
      }

      async function sync() {
        if (!focused || !active) return;
        if (syncing) {
          syncAgain = true;
          return;
        }
        clearTimeout(timer);
        timer = undefined;
        syncing = true;
        let failed = false;
        try {
          if (!id) {
            if (!uuid.test(peerId))
              throw new Error('This preview account doesn’t have a live chat.');
            id = (
              await chatService.openChat(
                peerId,
                peerIsCreator ? 'CREATOR' : undefined,
              )
            ).conversation.id;
          }
          const after = checkpoint?.id;
          const [access, history, token] = await Promise.all([
            chatService.getConversation(id),
            chatService.listMessages(
              id,
              after ? { direction: 'after', id: after } : undefined,
            ),
            authService.accessToken(),
          ]);
          if (!focused || !active) return;
          setPhotoToken(token);
          setThread({ ...access, id });
          if (!initialized) {
            setNextCursor(history.nextCursor);
            initialized = true;
            setError('');
          }

          let page = history;
          while (true) {
            for (const message of page.messages) {
              if (!checkpoint || message.sequence > checkpoint.sequence) {
                checkpoint = message;
              }
            }
            const incoming = page.messages;
            setMessages(previous => mergeMessages(previous, incoming));
            if (!after || !page.nextCursor) break;
            const next = await chatService.listMessages(id, {
              direction: 'after',
              id: page.nextCursor,
            });
            if (!focused || !active) return;
            page = next;
          }
        } catch (failure) {
          failed = true;
          if (focused && active && !initialized)
            setError(
              failure instanceof Error
                ? failure.message
                : 'Could not load this chat.',
            );
        } finally {
          syncing = false;
          if (syncAgain) {
            syncAgain = false;
            void sync();
          } else if (failed || !connected) {
            scheduleSync();
          }
        }
      }

      function updateActivity(state: string | null) {
        const foreground = state === 'active' || state === null;
        if (foreground === active) return;
        active = foreground;
        if (!active) {
          clearTimeout(timer);
          timer = undefined;
          closeSocket?.();
          closeSocket = undefined;
          connected = false;
          return;
        }

        closeSocket = chatService.openSocket(
          message => {
            if (!focused || !active || message.conversationId !== id) return;
            setMessages(previous => mergeMessages(previous, [message]));
            if (!initialized) return;
            if (!checkpoint || message.sequence > checkpoint.sequence + 1) {
              void sync();
            } else if (message.sequence === checkpoint.sequence + 1) {
              checkpoint = message;
            }
          },
          isConnected => {
            connected = isConnected;
            if (isConnected) void sync();
            else scheduleSync();
          },
        );
        void sync();
      }

      const subscription = AppState.addEventListener('change', updateActivity);
      updateActivity(AppState.currentState ?? null);
      return () => {
        focused = false;
        subscription.remove();
        clearTimeout(timer);
        closeSocket?.();
      };
    }, [chatId, peerId, peerIsCreator, revision]),
  );

  async function loadOlder() {
    if (!thread || !nextCursor || loadingOlder) return;
    setLoadingOlder(true);
    try {
      const page = await chatService.listMessages(thread.id, {
        direction: 'before',
        id: nextCursor,
      });
      setMessages(current => mergeMessages(current, page.messages));
      setNextCursor(page.nextCursor ?? null);
    } catch {
      setError('Could not load older messages. Try again.');
    } finally {
      setLoadingOlder(false);
    }
  }

  async function send(confirmedPrice?: number) {
    const text = draft.trim();
    const previousAttempt =
      pending.current?.text === text ? pending.current : null;
    if (
      !thread ||
      !text ||
      sendingRef.current ||
      (!previousAttempt && (!thread.canSend || thread.priceCoins == null))
    )
      return;
    const price = previousAttempt?.price ?? confirmedPrice ?? thread.priceCoins;
    if (price == null) return;
    sendingRef.current = true;
    setSending(true);
    setError('');
    if (pending.current?.text !== text)
      pending.current = {
        id: createClientMessageId(),
        text,
        price,
      };
    try {
      const { message, access } = await chatService.sendMessage(
        thread.id,
        pending.current.id,
        text,
        pending.current.price,
      );
      setThread({ id: thread.id, ...access });
      setMessages(previous => mergeMessages(previous, [message]));
      setDraft('');
      pending.current = null;
      void refreshWallet().catch(() => {});
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : 'Could not send the message.',
      );
      if (failure instanceof ApiError && failure.status < 500) {
        pending.current = null;
        setRevision(value => value + 1);
      }
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  }

  const needsCoins = thread?.priceCoins != null && !thread.canSend;
  const photoCost = thread?.photoPriceCoins;

  function requestPhoto(source: 'camera' | 'gallery') {
    if (pickingPhoto.current || pendingPicker.current || sendingRef.current)
      return;
    setAttachmentsOpen(false);
    if (Platform.OS === 'ios') {
      pendingPicker.current = source;
    } else {
      void choosePhoto(source);
    }
  }

  async function choosePhoto(source: 'camera' | 'gallery') {
    pickingPhoto.current = true;
    setError('');
    try {
      const uri = await (source === 'camera'
        ? takeProfilePhoto()
        : pickProfilePhoto());
      if (uri) setPhotoDraft({ uri, id: createClientMessageId() });
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : 'Could not select a photo.',
      );
    } finally {
      pickingPhoto.current = false;
    }
  }

  async function sendPhoto() {
    if (!thread || !photoDraft || sendingRef.current) return;
    const price = photoDraft.price ?? photoCost;
    if (price == null) return;
    if (photoDraft.price == null && thread.balance < price) {
      setPhotoShortfall(price);
      return;
    }
    sendingRef.current = true;
    setSending(true);
    setError('');
    setPhotoDraft({ ...photoDraft, price });
    try {
      const { message, access } = await chatService.sendPhoto(
        thread.id,
        photoDraft.id,
        photoDraft.uri,
        price,
      );
      setThread({ ...access, id: thread.id });
      setMessages(previous => mergeMessages(previous, [message]));
      setPhotoDraft(undefined);
      void refreshWallet().catch(() => {});
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : 'Could not send the photo.',
      );
      if (failure instanceof ApiError && failure.status < 500) {
        setPhotoDraft({ ...photoDraft, price: undefined });
        setRevision(value => value + 1);
        if (failure.status === 402) setPhotoShortfall(price);
      }
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  }

  function requestSend() {
    if (!thread || sendingRef.current) return;
    if (pending.current?.text === draft.trim()) {
      void send();
      return;
    }
    if (thread.priceCoins == null) return;
    if (needsCoins) {
      setInsufficientOpen(true);
      return;
    }
    if (!draft.trim()) return;
    if (
      thread.priceCoins > 0 &&
      !pending.current &&
      !messages.some(message => message.senderId !== peerId)
    ) {
      setQuotedFirstPrice(thread.priceCoins);
      return;
    }
    void send();
  }

  async function openCall(mode: CallMediaMode) {
    if (callButtonDisabled) return;
    setLoadingCall(true);
    try {
      const [{ creators }, { plan }] = await Promise.all([
        accountService.discoveryCreators(peerId),
        pricingService.getActivePlan(),
      ]);
      const creator = creators.find(item => item.id === peerId);
      if (!creator || !creator.isOnline) {
        Alert.alert(
          'Creator unavailable',
          'Try calling when the creator is online.',
        );
        return;
      }
      if (!plan) {
        Alert.alert('Calling unavailable', 'Rates haven’t been published yet.');
        return;
      }
      setCallTarget({
        creator: applyPlatformRates(toCreatorProfile(creator), plan),
        mode,
      });
    } catch {
      Alert.alert(`Couldn’t prepare the ${mode} call`, 'Please try again.');
    } finally {
      setLoadingCall(false);
    }
  }

  function startCall(creator: DiscoverCreator, mode: CallMediaMode) {
    setCallTarget(undefined);
    const rate =
      mode === 'video'
        ? creator.rates.videoCoinsPerMin
        : creator.rates.voiceCoinsPerMin;
    if (balance < rate) {
      setCallShortfall({ rate, mode });
      return;
    }
    const launch = mode === 'video' ? launchVideoCallFlow : launchVoiceCallFlow;
    void launch(navigation, creator).catch(() =>
      Alert.alert(`Couldn’t start the ${mode} call`, 'Please try again.'),
    );
  }

  async function openProfile() {
    setOptionsOpen(false);
    if (openingProfile) return;
    setOpeningProfile(true);
    try {
      const { creators } = await accountService.discoveryCreators(peerId);
      if (!creators[0]) {
        Alert.alert('Creator profile unavailable');
        return;
      }
      navigation.navigate('CreatorProfile', {
        creatorId: peerId,
        discoveryCreator: creators[0],
      });
    } catch {
      Alert.alert('Couldn’t open the profile', 'Please try again.');
    } finally {
      setOpeningProfile(false);
    }
  }

  function unavailable(label: string) {
    setOptionsOpen(false);
    setAttachmentsOpen(false);
    Alert.alert(label, 'This action isn’t available in live chat yet.');
  }
  return (
    <ScreenSafeArea
      edges={['top', 'left', 'right', 'bottom']}
      style={styles.screen}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.grow}
      >
        <View style={styles.header}>
          <IconCircleButton
            icon="arrow-left"
            accessibilityLabel="Back to messages"
            onPress={() => navigation.goBack()}
          />
          <Pressable
            style={[styles.row, styles.grow]}
            accessibilityRole="button"
            accessibilityLabel={'View profile for ' + peerName}
            disabled={openingProfile || peerIsCreator === false}
            onPress={() => void openProfile()}
          >
            {peerAvatarUri ? (
              <Image source={{ uri: peerAvatarUri }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarFallback]}>
                <Feather
                  name="user"
                  size={20}
                  color={colors.onSurfaceVariant}
                />
              </View>
            )}
            <View style={styles.grow}>
              <View style={styles.row}>
                <Text
                  numberOfLines={1}
                  style={[typography.titleMd, styles.grow]}
                >
                  {peerName}
                </Text>
                {peerVerified && (
                  <VerifiedBadge
                    size={16}
                    onPress={() => setVerificationOpen(true)}
                  />
                )}
              </View>
              {peerStatus && <StatusPill status={peerStatus} />}
            </View>
          </Pressable>
          <IconCircleButton
            icon="phone"
            size={32}
            bordered={false}
            disabled={callButtonDisabled}
            accessibilityLabel="Voice call"
            onPress={() => void openCall('voice')}
          />
          <IconCircleButton
            icon="video"
            size={32}
            bordered={false}
            disabled={callButtonDisabled}
            accessibilityLabel="Video call"
            onPress={() => void openCall('video')}
          />
          <IconCircleButton
            icon="more-vertical"
            size={32}
            bordered={false}
            accessibilityLabel="Chat options"
            onPress={() => setOptionsOpen(true)}
          />
        </View>
        {peerStatus === 'offline' && (
          <View style={styles.offlineBanner}>
            <Feather name="clock" size={16} color={colors.onPrimaryLight} />
            <Text style={[typography.bodySm, { color: colors.onPrimaryLight }]}>
              Offline · Replies later
            </Text>
          </View>
        )}
        {error && (
          <View style={styles.notice}>
            <Text
              accessibilityRole="alert"
              style={[typography.bodySm, styles.grow]}
            >
              {error}
            </Text>
            {!thread && (
              <SoftButton
                label="Retry"
                onPress={() => {
                  setError('');
                  setRevision(value => value + 1);
                }}
              />
            )}
          </View>
        )}
        {!thread && !error ? (
          <View style={styles.loading}>
            <ScreenSkeleton variant="private_chat" contentOnly />
          </View>
        ) : (
          <FlatList
            data={messages}
            style={styles.grow}
            keyboardShouldPersistTaps="handled"
            inverted
            contentContainerStyle={styles.messages}
            keyExtractor={message => message.id}
            ListHeaderComponent={
              error && pending.current?.text === draft.trim() ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Retry sending message"
                  onPress={requestSend}
                  style={[styles.message, styles.failedBubble]}
                >
                  <Text style={typography.bodyMd}>{draft.trim()}</Text>
                  <Text style={[typography.labelSm, styles.muted]}>
                    Couldn’t confirm delivery · Tap to retry
                  </Text>
                </Pressable>
              ) : undefined
            }
            ListFooterComponent={
              nextCursor ? (
                <SoftButton
                  label="Load older messages"
                  loading={loadingOlder}
                  onPress={() => void loadOlder()}
                />
              ) : undefined
            }
            renderItem={({ item }) => {
              const outgoing = item.senderId !== peerId;
              return (
                <View style={[styles.message, outgoing && styles.outgoing]}>
                  {item.hasPhoto && photoToken ? (
                    <Image
                      accessibilityLabel="Shared photo"
                      source={chatService.photoSource(item, photoToken)}
                      style={styles.chatPhoto}
                      resizeMode="contain"
                    />
                  ) : (
                    <Text style={typography.bodyMd}>{item.text}</Text>
                  )}
                  <Text style={[typography.labelSm, styles.muted]}>
                    {new Date(item.createdAt).toLocaleTimeString([], {
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                    {outgoing && item.chargedCoins > 0
                      ? ' · ' + item.chargedCoins + ' coins'
                      : ''}
                  </Text>
                </View>
              );
            }}
          />
        )}
        <View style={styles.footer}>
          {photoDraft && (
            <View style={styles.row}>
              <Image
                accessibilityLabel="Photo preview"
                source={{ uri: photoDraft.uri }}
                style={styles.photoPreview}
              />
              <SoftButton
                label="Remove"
                variant="secondary"
                disabled={sending}
                onPress={() => setPhotoDraft(undefined)}
              />
              <SoftButton
                label={`Send photo · ${
                  photoDraft.price ?? photoCost ?? '—'
                } coins`}
                loading={sending}
                disabled={sending || (photoDraft.price ?? photoCost) == null}
                onPress={() => void sendPhoto()}
              />
            </View>
          )}
          <View style={styles.row}>
            <Text style={[typography.bodySm, styles.grow, styles.muted]}>
              {thread?.priceCoins === 0 ? 'Reply to customer' : thread?.priceCoins != null
                ? thread.priceCoins +
                  ' coins/msg' +
                  (photoCost == null ? '' : ' · Photo ' + photoCost + ' coins')
                : thread
                ? 'Chat pricing unavailable'
                : ' '}
            </Text>
            <CoinBalancePill
              variant="compact"
              balance={thread?.balance ?? 0}
              onPress={() => navigation.navigate('MyWallet')}
            />
          </View>
          <View style={styles.row}>
            <IconCircleButton
              icon="camera"
              accessibilityLabel="Attach photo"
              disabled={photoCost == null || !!photoDraft || sending}
              onPress={() => setAttachmentsOpen(true)}
            />
            <TextInput
              style={styles.input}
              placeholder="Message"
              accessibilityLabel="Message"
              value={draft}
              onChangeText={setDraft}
              editable={!!thread && !sending}
              maxLength={4000}
              onSubmitEditing={requestSend}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                needsCoins ? 'Review insufficient coins' : 'Send message'
              }
              accessibilityState={{
                busy: sending,
                disabled:
                  sending ||
                  (!needsCoins && (!thread?.canSend || !draft.trim())),
              }}
              disabled={
                sending || (!needsCoins && (!thread?.canSend || !draft.trim()))
              }
              onPress={requestSend}
              style={styles.sendButton}
            >
              {sending ? (
                <ActivityIndicator size="small" color={colors.onPrimary} />
              ) : (
                <Feather name="send" size={20} color={colors.onPrimary} />
              )}
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
      {callTarget && (
        <VoiceCallConfirmationSheet
          visible
          creator={callTarget.creator}
          mode={callTarget.mode}
          balance={balance}
          onStartCall={() => startCall(callTarget.creator, callTarget.mode)}
          onCancel={() => setCallTarget(undefined)}
        />
      )}
      <InsufficientCoinsSheet
        visible={callShortfall != null}
        currentBalance={balance}
        requiredCoins={callShortfall?.rate ?? 0}
        context={callShortfall?.mode}
        onCancel={() => setCallShortfall(undefined)}
        onRecharge={() => {
          setCallShortfall(undefined);
          navigation.navigate('BuyCoins', { returnOrigin: 'chat' });
        }}
      />
      <FirstPaidMessageSheet
        visible={quotedFirstPrice !== undefined}
        creatorName={peerName}
        creatorAvatarUri={peerAvatarUri}
        creatorVerified={peerVerified}
        priceCoins={quotedFirstPrice ?? 0}
        balance={thread?.balance ?? 0}
        onCancel={() => setQuotedFirstPrice(undefined)}
        onConfirm={() => {
          const price = quotedFirstPrice;
          setQuotedFirstPrice(undefined);
          void send(price);
        }}
      />
      <InsufficientCoinsSheet
        visible={insufficientOpen || photoShortfall != null}
        currentBalance={thread?.balance ?? 0}
        requiredCoins={photoShortfall ?? thread?.priceCoins ?? 0}
        context={photoShortfall != null ? 'photo' : 'message'}
        onCancel={() => {
          setInsufficientOpen(false);
          setPhotoShortfall(undefined);
        }}
        onRecharge={() => {
          setInsufficientOpen(false);
          setPhotoShortfall(undefined);
          navigation.navigate('BuyCoins', { returnOrigin: 'chat' });
        }}
      />
      <PhotoAttachmentSheet
        visible={attachmentsOpen}
        photoCost={photoCost ?? 0}
        onTakePhoto={() => requestPhoto('camera')}
        onChooseGallery={() => requestPhoto('gallery')}
        onDismiss={() => {
          const source = pendingPicker.current;
          pendingPicker.current = undefined;
          if (source) void choosePhoto(source);
        }}
        onCancel={() => setAttachmentsOpen(false)}
      />
      <ChatOptionsSheet
        visible={optionsOpen}
        muted={false}
        onViewProfile={() => void openProfile()}
        onToggleMute={() => unavailable('Mute notifications')}
        onClearConversation={() => unavailable('Clear conversation')}
        onBlockCreator={() => unavailable('Block creator')}
        onReportCreator={() => unavailable('Report creator')}
        onCancel={() => setOptionsOpen(false)}
      />
      <CreatorVerificationSheet
        visible={verificationOpen}
        onClose={() => setVerificationOpen(false)}
        onVisitSafetyCentre={() => {
          setVerificationOpen(false);
          navigation.navigate('SafetyCentre');
        }}
      />
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  chatPhoto: { width: 190, height: 190, borderRadius: radii.md },
  photoPreview: { width: 48, height: 48, borderRadius: radii.sm },
  screen: { flex: 1, backgroundColor: colors.surface },
  grow: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    padding: space.pageMargin,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSecondary,
  },
  avatarFallback: { alignItems: 'center', justifyContent: 'center' },
  muted: { color: colors.onSurfaceVariant },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    padding: space.pageMargin,
  },
  loading: { flex: 1, padding: space.pageMargin },
  messages: { padding: space.pageMargin, gap: space.sm },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.pill,
    padding: space.sm,
    color: colors.onSurface,
  },
  message: {
    alignSelf: 'flex-start',
    maxWidth: '85%',
    padding: space.sm,
    gap: space.xs,
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceSecondary,
  },
  outgoing: { alignSelf: 'flex-end', backgroundColor: colors.primaryLight },
  failedBubble: {
    alignSelf: 'flex-end',
    borderWidth: 1,
    borderColor: colors.error,
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingHorizontal: space.pageMargin,
    paddingVertical: space.sm,
    backgroundColor: colors.primaryLight,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    padding: space.pageMargin,
    gap: space.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
