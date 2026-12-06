import React, { useEffect, useRef, useState } from 'react';
import type { PhotoPlanMax } from '../constants/pricing';
import {
  Modal,
  Pressable,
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
import { PRICING, formatInr } from '../constants/pricing';
import { creatorCommissionLabel } from '../storage/creatorEarnings';

const CREATOR_LEAD = creatorCommissionLabel();
import { colors, radii, space, type } from '../theme/tokens';
import { PrimaryButton } from './PrimaryButton';
import type { PricingModalReason } from './PricingModal.types';

export type { PricingModalReason } from './PricingModal.types';

type Props = {
  visible: boolean;
  reason: PricingModalReason;
  freeSlotsUsed?: number;
  photosUsed?: number;
  photoPlanMax?: number;
  chatHourlyRateInr?: number;
  onClose: () => void;
  onPurchaseChatHour: () => void;
  onConfirmCall: () => void;
  onPurchasePhotoPlan: (maxPhotos: PhotoPlanMax) => void;
};

const SPRING = { damping: 26, stiffness: 300, mass: 0.88 };
const SHEET_HIDDEN_Y = 520;

type TierKey = 'chat' | 'voice' | 'video';

const TIERS: {
  key: TierKey;
  icon: string;
  label: string;
  price: number;
  unit: string;
}[] = [
  {
    key: 'chat',
    icon: 'message-circle',
    label: 'Chat',
    price: PRICING.chat.amountInr,
    unit: PRICING.chat.unit,
  },
  {
    key: 'voice',
    icon: 'phone',
    label: 'Voice',
    price: PRICING.voice.amountInr,
    unit: PRICING.voice.unit,
  },
  {
    key: 'video',
    icon: 'video',
    label: 'Video',
    price: PRICING.video.amountInr,
    unit: PRICING.video.unit,
  },
];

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
  freeSlotsUsed = PRICING.freeChatThreadsWithReply,
  photosUsed = 0,
  photoPlanMax = 0,
  chatHourlyRateInr,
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

  const selectedPhotoPrice =
    PRICING.photoPlans.find(p => p.maxPhotos === selectedPhotoPlan)?.amountInr ??
    PRICING.photoPlans[0].amountInr;

  const chatHourRate = chatHourlyRateInr ?? PRICING.chat.amountInr;

  const title =
    reason === 'photos'
      ? 'Photo sharing'
      : reason === 'creator-chat'
        ? 'Chat with creator'
        : reason === 'chat-locked'
          ? 'Upgrade to continue'
          : reason === 'voice'
            ? 'Voice call'
            : 'Video call';

  const lead =
    reason === 'photos'
      ? photoPlanMax > 0
        ? `You have used ${photosUsed} of ${photoPlanMax} photos on your plan. Pick a plan to send and receive more.`
        : 'Send and receive photos in chat. Choose how many pictures you want per plan.'
      : reason === 'creator-chat'
        ? `Paid hourly chat — no free tier. ${CREATOR_LEAD}`
        : reason === 'chat-locked'
          ? `You have used ${freeSlotsUsed} of ${PRICING.freeChatThreadsWithReply} free chats with replies. Purchase a pass to keep messaging.`
          : reason === 'voice'
            ? 'This call is billed per minute for as long as you stay connected.'
            : 'This call is billed per minute for as long as you stay connected.';

  const primaryLabel =
    reason === 'photos'
      ? `Get ${selectedPhotoPlan} photos — ${formatInr(selectedPhotoPrice)}`
      : reason === 'chat-locked' || reason === 'creator-chat'
        ? `Continue — ${formatInr(chatHourRate)} / hour`
        : reason === 'voice'
          ? `Start call — ${formatInr(PRICING.voice.amountInr)} / min`
          : `Start call — ${formatInr(PRICING.video.amountInr)} / min`;

  const onPrimary =
    reason === 'photos'
      ? () => onPurchasePhotoPlan(selectedPhotoPlan)
      : reason === 'chat-locked' || reason === 'creator-chat'
        ? onPurchaseChatHour
        : onConfirmCall;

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
      backdrop.value = withTiming(1, { duration: 240 });
      sheetY.value = withSpring(0, SPRING);
      return;
    }

    if (!wasVisibleRef.current) {
      return;
    }
    wasVisibleRef.current = false;

    backdrop.value = withTiming(0, { duration: 200 });
    sheetY.value = withTiming(
      SHEET_HIDDEN_Y,
      { duration: 280, easing: Easing.in(Easing.cubic) },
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
          accessibilityLabel="Close"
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

          <Text style={styles.title}>{title}</Text>
          <Text style={styles.lead}>{lead}</Text>

          {reason === 'photos' ? (
            <View style={styles.tierList}>
              {PRICING.photoPlans.map(plan => {
                const active = plan.maxPhotos === selectedPhotoPlan;
                return (
                  <Pressable
                    key={plan.maxPhotos}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => setSelectedPhotoPlan(plan.maxPhotos)}
                    style={({ pressed }) => [
                      styles.tierRow,
                      active && styles.tierRowActive,
                      pressed && styles.tierPressed,
                    ]}>
                    <View
                      style={[
                        styles.tierIconWrap,
                        active && styles.tierIconWrapActive,
                      ]}>
                      <Feather
                        name="image"
                        size={18}
                        color={active ? colors.accentInk : colors.ink}
                      />
                    </View>
                    <View style={styles.tierCopy}>
                      <Text
                        style={[
                          styles.tierLabel,
                          active && styles.tierLabelActive,
                        ]}>
                        {plan.maxPhotos} photos
                      </Text>
                      <Text style={styles.tierUnit}>send and receive</Text>
                    </View>
                    <Text
                      style={[
                        styles.tierPrice,
                        active && styles.tierPriceActive,
                      ]}>
                      {formatInr(plan.amountInr)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ) : (
            <View style={styles.tierList}>
              {TIERS.map(tier => {
                const active = tier.key === highlighted;
                return (
                  <View
                    key={tier.key}
                    style={[styles.tierRow, active && styles.tierRowActive]}>
                    <View
                      style={[
                        styles.tierIconWrap,
                        active && styles.tierIconWrapActive,
                      ]}>
                      <Feather
                        name={tier.icon}
                        size={18}
                        color={active ? colors.accentInk : colors.ink}
                      />
                    </View>
                    <View style={styles.tierCopy}>
                      <Text
                        style={[
                          styles.tierLabel,
                          active && styles.tierLabelActive,
                        ]}>
                        {tier.label}
                      </Text>
                      <Text style={styles.tierUnit}>{tier.unit}</Text>
                    </View>
                    <Text
                      style={[
                        styles.tierPrice,
                        active && styles.tierPriceActive,
                      ]}>
                      {formatInr(tier.price)}
                    </Text>
                  </View>
                );
              })}
            </View>
          )}

          <PrimaryButton label={primaryLabel} onPress={onPrimary} style={styles.cta} />

          <Pressable
            accessibilityRole="button"
            onPress={onClose}
            style={({ pressed }) => [
              styles.cancelHit,
              pressed && styles.cancelPressed,
            ]}>
            <Text style={styles.cancel}>Cancel</Text>
          </Pressable>

          <Text style={styles.fine}>
            Payment integration coming soon. Prices shown in INR.
          </Text>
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
    backgroundColor: colors.paper3,
    borderTopLeftRadius: radii.photo,
    borderTopRightRadius: radii.photo,
    paddingHorizontal: space.lg,
    paddingTop: space.sm,
    borderTopWidth: 1,
    borderColor: colors.rule,
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 24,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.rule,
    marginBottom: space.md,
  },
  title: {
    fontFamily: type.body,
    fontSize: 20,
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: -0.3,
  },
  lead: {
    fontFamily: type.body,
    fontSize: 15,
    lineHeight: 22,
    color: colors.muted,
    marginTop: space.xs,
    marginBottom: space.lg,
  },
  tierList: {
    gap: space.sm,
    marginBottom: space.lg,
  },
  tierRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: space.md,
    paddingHorizontal: space.md,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.rule,
    backgroundColor: colors.white,
    gap: space.md,
  },
  tierRowActive: {
    borderColor: colors.accent,
    backgroundColor: colors.slot,
  },
  tierPressed: {
    opacity: 0.92,
  },
  tierIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.paper2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tierIconWrapActive: {
    backgroundColor: colors.accent,
  },
  tierCopy: {
    flex: 1,
    minWidth: 0,
  },
  tierLabel: {
    fontFamily: type.body,
    fontSize: 16,
    fontWeight: '600',
    color: colors.ink,
  },
  tierLabelActive: {
    color: colors.ink2,
  },
  tierUnit: {
    fontFamily: type.body,
    fontSize: 13,
    color: colors.muted,
    marginTop: 2,
  },
  tierPrice: {
    fontFamily: type.body,
    fontSize: 17,
    fontWeight: '700',
    color: colors.ink,
  },
  tierPriceActive: {
    color: colors.accentDeep,
  },
  cta: {
    width: '100%',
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
    fontSize: 16,
    fontWeight: '600',
    color: colors.muted,
  },
  fine: {
    fontFamily: type.body,
    fontSize: 11,
    lineHeight: 15,
    color: colors.muted,
    textAlign: 'center',
    marginTop: space.sm,
  },
});
