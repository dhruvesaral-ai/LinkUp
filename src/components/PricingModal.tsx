import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';
import { PRICING, formatInr, type PhotoPlanMax } from '../constants/pricing';
import type { Price } from '../services/pricing.service';
import { colors, radii, space, type } from '../theme/tokens';
import { PrimaryButton } from './PrimaryButton';
import type { PricingModalReason } from './PricingModal.types';

export type { PricingModalReason } from './PricingModal.types';

type Props = {
  visible: boolean;
  reason: PricingModalReason;
  offers?: Price[];
  freeSlotsUsed?: number;
  photosUsed?: number;
  photoPlanMax?: number;
  chatHourlyRateInr?: number;
  checkoutEnabled?: boolean;
  onClose: () => void;
  onPurchaseChatHour?: () => void;
  onConfirmCall?: () => void;
  onPurchasePhotoPlan?: (maxPhotos: PhotoPlanMax) => void;
};

const SPRING = { damping: 26, stiffness: 300, mass: 0.88 };
const SHEET_HIDDEN_Y = 560;

type TierKey = 'chat' | 'voice' | 'video';

function reasonToTier(reason: PricingModalReason): TierKey {
  if (reason === 'voice') {
    return 'voice';
  }
  if (reason === 'video') {
    return 'video';
  }
  return 'chat';
}

function defaultPhotoPlan(): PhotoPlanMax {
  return PRICING.photoPlans[1]?.maxPhotos ?? 6;
}

export function PricingModal({
  visible,
  reason,
  offers,
  freeSlotsUsed = PRICING.freeChatThreadsWithReply,
  photosUsed = 0,
  photoPlanMax = 0,
  chatHourlyRateInr,
  checkoutEnabled = false,
  onClose,
  onPurchaseChatHour,
  onConfirmCall,
  onPurchasePhotoPlan,
}: Props) {
  const insets = useSafeAreaInsets();
  const [presented, setPresented] = useState(visible);
  const [selectedPhotoPlan, setSelectedPhotoPlan] =
    useState<PhotoPlanMax>(defaultPhotoPlan());
  const wasVisibleRef = useRef(visible);
  const backdrop = useSharedValue(0);
  const sheetY = useSharedValue(SHEET_HIDDEN_Y);

  const highlighted = reasonToTier(reason);

  const resolvedOffers = useMemo(() => {
    const chat = offers?.find(item => item.product === 'CHAT');
    const voice = offers?.find(item => item.product === 'VOICE');
    const video = offers?.find(item => item.product === 'VIDEO');
    const photos = offers?.filter(item => item.product === 'PHOTO_PACK') ?? [];

    return {
      chatMessages: chat?.quantity ?? PRICING.chat.messageCount,
      chatAmountInr: chat
        ? chat.amountPaise / 100
        : (chatHourlyRateInr ?? PRICING.chat.amountInr),
      voiceAmountInr: voice ? voice.amountPaise / 100 : PRICING.voice.amountInr,
      videoAmountInr: video ? video.amountPaise / 100 : PRICING.video.amountInr,
      photoPlans:
        photos.length > 0
          ? photos.map(item => ({
              maxPhotos: item.quantity as PhotoPlanMax,
              amountInr: item.amountPaise / 100,
            }))
          : PRICING.photoPlans,
    };
  }, [offers, chatHourlyRateInr]);

  const selectedPhotoPrice =
    resolvedOffers.photoPlans.find(p => p.maxPhotos === selectedPhotoPlan)
      ?.amountInr ??
    resolvedOffers.photoPlans[0]?.amountInr ??
    PRICING.photoPlans[0].amountInr;

  const title =
    reason === 'photos'
      ? 'Photo packs'
      : reason === 'creator-chat' || reason === 'chat-locked'
        ? 'Chat plan'
        : reason === 'voice'
          ? 'Voice call'
          : reason === 'video'
            ? 'Video call'
            : 'Plans and rates';

  const lead =
    reason === 'photos'
      ? photoPlanMax > 0
        ? `Used ${photosUsed} of ${photoPlanMax} photos on your current pack.`
        : 'Send and receive photos in chat with a fixed-size pack.'
      : reason === 'creator-chat' || reason === 'chat-locked'
        ? `Unlock ${resolvedOffers.chatMessages} messages you send in this conversation for ${formatInr(resolvedOffers.chatAmountInr)}.`
        : reason === 'voice' || reason === 'video'
          ? 'Calls are billed per connected minute at the rate below.'
          : freeSlotsUsed < 0
            ? 'Pay per conversation for chat packs and per connected minute for calls.'
            : 'Pay per conversation for chat packs and per minute for live calls.';

  const showPrimaryAction =
    checkoutEnabled &&
    ((reason === 'photos' && Boolean(onPurchasePhotoPlan)) ||
      ((reason === 'chat-locked' || reason === 'creator-chat') &&
        Boolean(onPurchaseChatHour)) ||
      ((reason === 'voice' || reason === 'video') && Boolean(onConfirmCall)));

  const primaryLabel = showPrimaryAction
    ? reason === 'photos'
      ? `Get ${selectedPhotoPlan} photos (${formatInr(selectedPhotoPrice)})`
      : reason === 'chat-locked' || reason === 'creator-chat'
        ? `Unlock ${resolvedOffers.chatMessages} messages (${formatInr(resolvedOffers.chatAmountInr)})`
        : reason === 'voice'
          ? `Start call (${formatInr(resolvedOffers.voiceAmountInr)}/min)`
          : `Start call (${formatInr(resolvedOffers.videoAmountInr)}/min)`
    : 'Done';

  const onPrimary = showPrimaryAction
    ? reason === 'photos'
      ? () => onPurchasePhotoPlan?.(selectedPhotoPlan)
      : reason === 'chat-locked' || reason === 'creator-chat'
        ? () => onPurchaseChatHour?.()
        : () => onConfirmCall?.()
    : onClose;

  useEffect(() => {
    if (visible && reason === 'photos') {
      setSelectedPhotoPlan(
        photoPlanMax === 3 || photoPlanMax === 6 || photoPlanMax === 9
          ? photoPlanMax
          : defaultPhotoPlan(),
      );
    }
  }, [visible, reason, photoPlanMax]);

  useEffect(() => {
    if (visible) {
      wasVisibleRef.current = true;
      setPresented(true);
      backdrop.value = withTiming(1, { duration: 220 });
      sheetY.value = withSpring(0, SPRING);
      return;
    }

    if (!wasVisibleRef.current) {
      return;
    }
    wasVisibleRef.current = false;

    backdrop.value = withTiming(0, { duration: 180 });
    sheetY.value = withTiming(
      SHEET_HIDDEN_Y,
      { duration: 240, easing: Easing.in(Easing.cubic) },
      finished => {
        if (finished) {
          runOnJS(setPresented)(false);
        }
      },
    );
  }, [visible, backdrop, sheetY]);

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdrop.value * 0.5,
  }));

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: sheetY.value }],
  }));

  if (!presented) {
    return null;
  }

  return (
    <Modal
      visible={presented}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}>
      <View style={styles.root} pointerEvents="box-none">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close plans"
          style={StyleSheet.absoluteFill}
          onPress={onClose}>
          <Animated.View style={[styles.backdrop, backdropStyle]} />
        </Pressable>

        <Animated.View
          pointerEvents="box-none"
          style={[
            styles.sheet,
            sheetStyle,
            { paddingBottom: Math.max(insets.bottom, space.md) + space.sm },
          ]}>
          <View style={styles.handle} accessibilityElementsHidden />

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.sheetScroll}>
            <View style={styles.headerBlock}>
              <Text style={styles.title}>{title}</Text>
              <Text style={styles.lead}>{lead}</Text>
            </View>

            {reason === 'photos' ? (
              <View style={styles.ledgerCard}>
                {resolvedOffers.photoPlans.map((plan, index) => {
                  const active = plan.maxPhotos === selectedPhotoPlan;
                  return (
                    <Pressable
                      key={plan.maxPhotos}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      onPress={() => setSelectedPhotoPlan(plan.maxPhotos)}
                      style={({ pressed }) => [
                        styles.ledgerRow,
                        index > 0 && styles.ledgerRowBorder,
                        active && styles.ledgerRowSelected,
                        pressed && styles.rowPressed,
                      ]}>
                      <View
                        style={[
                          styles.iconBadge,
                          active && styles.iconBadgeActive,
                        ]}>
                        <Feather
                          name="image"
                          size={18}
                          color={active ? colors.accentInk : colors.ink}
                        />
                      </View>
                      <View style={styles.rowCopy}>
                        <Text style={styles.rowTitle}>
                          {plan.maxPhotos} photos
                        </Text>
                        <Text style={styles.rowMeta}>
                          Successful photo sends
                        </Text>
                      </View>
                      <View style={styles.priceWrap}>
                        <Text
                          style={[
                            styles.priceText,
                            active && styles.priceTextActive,
                          ]}>
                          {formatInr(plan.amountInr)}
                        </Text>
                        <Text style={styles.priceSub}>per pack</Text>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            ) : (
              <>
                <View
                  style={[
                    styles.featuredCard,
                    highlighted === 'chat' && styles.featuredCardActive,
                  ]}>
                  <View style={styles.featuredTop}>
                    <View
                      style={[
                        styles.iconBadge,
                        highlighted === 'chat' && styles.iconBadgeActive,
                      ]}>
                      <Feather
                        name="message-square"
                        size={18}
                        color={
                          highlighted === 'chat' ? colors.accentInk : colors.ink
                        }
                      />
                    </View>
                    <View style={styles.rowCopy}>
                      <Text style={styles.featuredTitle}>Chat pack</Text>
                      <Text style={styles.featuredScope}>
                        {resolvedOffers.chatMessages} user-side messages per
                        conversation
                      </Text>
                    </View>
                    <View style={styles.priceWrap}>
                      <Text style={styles.featuredPrice}>
                        {formatInr(resolvedOffers.chatAmountInr)}
                      </Text>
                      <Text style={styles.priceSub}>
                        {resolvedOffers.chatMessages} msgs
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.featuredNote}>
                    Only messages you send count toward the pack. Replies from
                    the other person are always free.
                  </Text>
                </View>

                <Text style={styles.groupTitle}>Live calls</Text>
                <View style={styles.ledgerCard}>
                  {[
                    {
                      key: 'voice' as const,
                      icon: 'phone',
                      label: 'Voice call',
                      meta: 'Connected audio time',
                      price: resolvedOffers.voiceAmountInr,
                    },
                    {
                      key: 'video' as const,
                      icon: 'video',
                      label: 'Video call',
                      meta: 'Connected video time',
                      price: resolvedOffers.videoAmountInr,
                    },
                  ].map((item, index) => {
                    const active = item.key === highlighted;
                    return (
                      <View
                        key={item.key}
                        style={[
                          styles.ledgerRow,
                          index > 0 && styles.ledgerRowBorder,
                          active && styles.ledgerRowSelected,
                        ]}>
                        <View
                          style={[
                            styles.iconBadge,
                            active && styles.iconBadgeActive,
                          ]}>
                          <Feather
                            name={item.icon}
                            size={18}
                            color={active ? colors.accentInk : colors.ink}
                          />
                        </View>
                        <View style={styles.rowCopy}>
                          <Text style={styles.rowTitle}>{item.label}</Text>
                          <Text style={styles.rowMeta}>{item.meta}</Text>
                        </View>
                        <View style={styles.priceWrap}>
                          <Text
                            style={[
                              styles.priceText,
                              active && styles.priceTextActive,
                            ]}>
                            {formatInr(item.price)}
                          </Text>
                          <Text style={styles.priceSub}>per min</Text>
                        </View>
                      </View>
                    );
                  })}
                </View>

                {reason === 'plans' ? (
                  <>
                    <Text style={styles.groupTitle}>Photo packs</Text>
                    <View style={styles.photoChips}>
                      {resolvedOffers.photoPlans.map(plan => (
                        <View key={plan.maxPhotos} style={styles.photoChip}>
                          <Text style={styles.photoChipCount}>
                            {plan.maxPhotos} photos
                          </Text>
                          <Text style={styles.photoChipPrice}>
                            {formatInr(plan.amountInr)}
                          </Text>
                        </View>
                      ))}
                    </View>
                  </>
                ) : null}
              </>
            )}

            <PrimaryButton
              label={primaryLabel}
              onPress={onPrimary}
              style={styles.cta}
            />

            {showPrimaryAction ? (
              <Pressable
                accessibilityRole="button"
                onPress={onClose}
                style={({ pressed }) => [
                  styles.cancelHit,
                  pressed && styles.cancelPressed,
                ]}>
                <Text style={styles.cancel}>Cancel</Text>
              </Pressable>
            ) : null}

            <Text style={styles.fine}>
              {checkoutEnabled
                ? 'All prices shown in INR.'
                : 'In-app checkout is coming soon. All prices shown in INR.'}
            </Text>
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.ink,
  },
  sheet: {
    maxHeight: '86%',
    backgroundColor: colors.paper3,
    borderTopLeftRadius: radii.photo,
    borderTopRightRadius: radii.photo,
    paddingHorizontal: space.lg,
    paddingTop: space.sm,
    borderTopWidth: 2,
    borderColor: colors.ink,
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.14,
    shadowRadius: 16,
    elevation: 24,
  },
  sheetScroll: {
    paddingBottom: space.xs,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.rule,
    marginBottom: space.md,
  },
  headerBlock: {
    marginBottom: space.md,
  },
  title: {
    fontFamily: type.display,
    fontSize: 22,
    color: colors.ink,
  },
  lead: {
    fontFamily: type.body,
    fontSize: 15,
    lineHeight: 22,
    color: colors.muted,
    marginTop: space.xs,
  },
  featuredCard: {
    borderRadius: radii.card,
    borderWidth: 2,
    borderColor: colors.rule,
    backgroundColor: colors.white,
    padding: space.md,
    gap: space.sm,
  },
  featuredCardActive: {
    borderColor: colors.accent,
    backgroundColor: colors.slot,
  },
  featuredTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  featuredTitle: {
    fontFamily: type.body,
    fontSize: 17,
    fontWeight: '700',
    color: colors.ink,
  },
  featuredScope: {
    fontFamily: type.body,
    fontSize: 13,
    color: colors.ink2,
    marginTop: 2,
  },
  featuredPrice: {
    fontFamily: type.display,
    fontSize: 24,
    color: colors.accent,
    fontVariant: ['tabular-nums'],
  },
  featuredNote: {
    fontFamily: type.body,
    fontSize: 13,
    lineHeight: 19,
    color: colors.muted,
    paddingTop: space.xs,
    borderTopWidth: 1,
    borderTopColor: colors.rule,
  },
  groupTitle: {
    fontFamily: type.body,
    fontSize: 14,
    fontWeight: '700',
    color: colors.ink2,
    marginTop: space.md,
    marginBottom: space.xs,
  },
  ledgerCard: {
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.rule,
    backgroundColor: colors.white,
    overflow: 'hidden',
  },
  ledgerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: space.sm + 4,
    paddingHorizontal: space.md,
    gap: space.md,
  },
  ledgerRowBorder: {
    borderTopWidth: 1,
    borderTopColor: colors.rule,
  },
  ledgerRowSelected: {
    backgroundColor: colors.slot,
  },
  rowPressed: {
    opacity: 0.9,
  },
  iconBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.paper2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBadgeActive: {
    backgroundColor: colors.accent,
  },
  rowCopy: {
    flex: 1,
    minWidth: 0,
  },
  rowTitle: {
    fontFamily: type.body,
    fontSize: 15,
    fontWeight: '700',
    color: colors.ink,
  },
  rowMeta: {
    fontFamily: type.body,
    fontSize: 13,
    color: colors.muted,
    marginTop: 1,
  },
  priceWrap: {
    alignItems: 'flex-end',
  },
  priceText: {
    fontFamily: type.body,
    fontSize: 17,
    fontWeight: '700',
    color: colors.ink,
    fontVariant: ['tabular-nums'],
  },
  priceTextActive: {
    color: colors.accent,
  },
  priceSub: {
    fontFamily: type.body,
    fontSize: 12,
    color: colors.muted,
  },
  photoChips: {
    flexDirection: 'row',
    gap: space.sm,
  },
  photoChip: {
    flex: 1,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.rule,
    backgroundColor: colors.white,
    paddingVertical: space.sm + 2,
    paddingHorizontal: space.sm,
    alignItems: 'center',
  },
  photoChipCount: {
    fontFamily: type.body,
    fontSize: 13,
    fontWeight: '600',
    color: colors.muted,
  },
  photoChipPrice: {
    fontFamily: type.body,
    fontSize: 16,
    fontWeight: '700',
    color: colors.ink,
    fontVariant: ['tabular-nums'],
    marginTop: 2,
  },
  cta: {
    width: '100%',
    marginTop: space.lg,
  },
  cancelHit: {
    alignSelf: 'center',
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: space.lg,
    marginTop: space.xs,
  },
  cancelPressed: {
    opacity: 0.65,
  },
  cancel: {
    fontFamily: type.body,
    fontSize: 15,
    fontWeight: '600',
    color: colors.muted,
  },
  fine: {
    fontFamily: type.body,
    fontSize: 12,
    lineHeight: 16,
    color: colors.muted,
    textAlign: 'center',
    marginTop: space.sm,
  },
});
