import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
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
import { accountService } from '../services/account.service';
import { usePublishedPlan } from '../hooks/usePricingCatalog';
import { IconCircleButton } from '../components/IconCircleButton';
import { ScreenSafeArea } from '../components/ScreenSafeArea';
import { SoftButton } from '../components/SoftButton';
import { StatusPill } from '../components/StatusPill';
import { VerifiedBadge } from '../components/VerifiedBadge';
import { ScreenSkeleton } from '../components/system/ScreenSkeletons';
import { useWallet } from '../context/WalletContext';
import type { RootStackParamList } from '../navigation/types';
import { ApiError } from '../services/api-method';
import {
  chatService,
  createClientMessageId,
  type ChatAccess,
  type Message,
} from '../services/chat.service';
import { colors, radii, space, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'ChatThread'>;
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
  const { refresh: refreshWallet } = useWallet();
  const { data: plan } = usePublishedPlan();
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
      let current = true;
      let timer: ReturnType<typeof setTimeout> | undefined;
      let id = chatId && uuid.test(chatId) ? chatId : undefined;
      let firstLoad = true;
      async function load() {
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
          const [access, history] = await Promise.all([
            chatService.getConversation(id),
            chatService.listMessages(id),
          ]);
          if (!current) return;
          setThread({
            id,
            canSend: access.canSend,
            priceCoins: access.priceCoins,
            balance: access.balance,
          });
          setMessages(previous => mergeMessages(previous, history.messages));
          if (firstLoad) {
            setNextCursor(history.nextCursor ?? null);
            firstLoad = false;
          }
        } catch (failure) {
          if (current && firstLoad)
            setError(
              failure instanceof Error
                ? failure.message
                : 'Could not load this chat.',
            );
        } finally {
          if (current && !firstLoad)
            timer = setTimeout(() => void load(), 5000);
        }
      }
      void load();
      return () => {
        current = false;
        clearTimeout(timer);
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
  const photoCost = plan?.photoCoinsPerPhoto;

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
      !pending.current &&
      !messages.some(message => message.senderId !== peerId)
    ) {
      setQuotedFirstPrice(thread.priceCoins);
      return;
    }
    void send();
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
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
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
            disabled
            accessibilityLabel="Voice call unavailable"
          />
          <IconCircleButton
            icon="video"
            size={32}
            bordered={false}
            disabled
            accessibilityLabel="Video call unavailable"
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
                  <Text style={typography.bodyMd}>{item.text}</Text>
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
          <View style={styles.row}>
            <Text style={[typography.bodySm, styles.grow, styles.muted]}>
              {thread?.priceCoins != null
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
        visible={insufficientOpen}
        currentBalance={thread?.balance ?? 0}
        requiredCoins={thread?.priceCoins ?? 0}
        context="message"
        onCancel={() => setInsufficientOpen(false)}
        onRecharge={() => {
          setInsufficientOpen(false);
          navigation.navigate('BuyCoins', { returnOrigin: 'chat' });
        }}
      />
      <PhotoAttachmentSheet
        visible={attachmentsOpen}
        photoCost={photoCost ?? 0}
        onTakePhoto={() => unavailable('Photo sharing')}
        onChooseGallery={() => unavailable('Photo sharing')}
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
