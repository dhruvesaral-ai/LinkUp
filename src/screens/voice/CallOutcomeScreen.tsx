import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { IconCircleButton } from '../../components/IconCircleButton';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { SoftButton } from '../../components/SoftButton';
import { VerifiedBadge } from '../../components/VerifiedBadge';
import { ConversationFeedbackSheet } from '../../components/voice/ConversationFeedbackSheet';
import { QuickRechargeSheet } from '../../components/voice/QuickRechargeSheet';
import { VoiceCallConfirmationSheet } from '../../components/voice/VoiceCallConfirmationSheet';
import { useWallet } from '../../context/WalletContext';
import { findMockCreator } from '../../data/mockCreators';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'CallOutcome'>;

export function CallOutcomeScreen({ navigation, route }: Props) {
  const {
    mode = 'voice',
    outcome,
    creatorId,
    peerName,
    creator: routeCreator,
    durationLabel = '08:24',
    coinsSpent = 0,
  } = route.params;
  const { balance, addCoins } = useWallet();
  const creator = routeCreator ?? findMockCreator(creatorId, peerName);
  const isVideo = mode === 'video';
  const callRate = isVideo
    ? creator.rates.videoCoinsPerMin
    : creator.rates.voiceCoinsPerMin;

  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [rechargeOpen, setRechargeOpen] = useState(false);
  const [confirmCallOpen, setConfirmCallOpen] = useState(false);

  const openChat = () => {
    navigation.replace('ChatThread', {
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

  const goDiscover = () => {
    navigation.popToTop();
  };

  const startOutgoingCall = () => {
    if (isVideo) {
      navigation.replace('VideoCall', {
        peerId: creator.id,
        peerName: creator.fullName,
        creatorId: creator.id,
        creator,
        initialPhase: 'outgoing',
      });
      return;
    }
    navigation.replace('VoiceCall', {
      callId: `call-${creator.id}`,
      peerName: creator.fullName,
      creatorId: creator.id,
      creator,
      initialPhase: 'outgoing',
    });
  };

  const showCloseHeader = outcome === 'busy' || outcome === 'unanswered';

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}>
      {showCloseHeader ? (
        <View style={styles.header}>
          <IconCircleButton
            icon="x"
            accessibilityLabel="Close"
            onPress={() => navigation.goBack()}
          />
        </View>
      ) : (
        <View style={styles.headerSpacer} />
      )}

      <ScrollView
        contentContainerStyle={styles.center}
        showsVerticalScrollIndicator={false}>
        {outcome === 'busy' ? (
          <>
            <View style={styles.badgeAvatarWrap}>
              <Image
                source={{ uri: creator.photos[0] }}
                style={styles.avatarLg}
                resizeMode="cover"
              />
              <View style={styles.busyPill}>
                <View style={styles.busyDot} />
                <Text style={[typography.labelSm, styles.busyText]}>Busy</Text>
              </View>
            </View>

            <View style={styles.copyBlock}>
              <Text style={[typography.headlineLg, styles.headline]}>
                They&apos;re in another conversation.
              </Text>
              <Text style={[typography.bodyMd, styles.supporting]}>
                {creator.firstName} is currently on another call. No coins were
                deducted from your balance.
              </Text>
            </View>
          </>
        ) : null}

        {outcome === 'unanswered' ? (
          <>
            <View style={styles.badgeAvatarWrap}>
              <Image
                source={{ uri: creator.photos[0] }}
                style={styles.avatarLg}
                resizeMode="cover"
              />
              <View style={styles.noAnswerPill}>
                <Text style={[typography.labelSm, styles.noAnswerText]}>
                  No answer
                </Text>
              </View>
            </View>

            <View style={styles.copyBlock}>
              <Text style={[typography.headlineLg, styles.headline]}>
                Couldn&apos;t connect this time.
              </Text>
              <Text style={[typography.bodyMd, styles.supporting]}>
                {creator.firstName} couldn&apos;t pick up right now. Leave a
                quick message or try again in a moment.
              </Text>
            </View>

            <View style={styles.reassurancePill}>
              <MaterialIcons
                name="verified-user"
                size={18}
                color={colors.onSurfaceVariant}
              />
              <Text style={[typography.bodySm, styles.reassuranceText]}>
                No coins were deducted.
              </Text>
            </View>
          </>
        ) : null}

        {outcome === 'insufficient_balance' ? (
          <>
            <Image
              source={{ uri: creator.photos[0] }}
              style={styles.avatarMd}
              resizeMode="cover"
            />

            <View style={styles.copyBlock}>
              <Text style={[typography.headlineMd, styles.headline]}>
                Your coin balance ran out
              </Text>
              <Text style={[typography.bodyMd, styles.supporting]}>
                {isVideo
                  ? `The video call with ${creator.firstName} ended because your wallet reached 0 coins. Top up whenever you'd like to continue.`
                  : `The voice call with ${creator.firstName} ended because your wallet reached 0 coins.`}
              </Text>
            </View>

            <View style={styles.summaryCard}>
              <View style={styles.summaryRow}>
                <Text style={[typography.bodyMd, styles.summaryLabel]}>
                  {isVideo ? 'Video duration' : 'Call duration'}
                </Text>
                <Text style={[typography.labelMd, styles.summaryValue]}>
                  {durationLabel}
                </Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={[typography.bodyMd, styles.summaryLabel]}>
                  Coins spent
                </Text>
                <Text style={[typography.labelMd, styles.summaryValue]}>
                  {coinsSpent} coins
                </Text>
              </View>
              <View style={styles.summaryDividerRow}>
                <Text style={[typography.labelMd, styles.summaryLabelBold]}>
                  Remaining balance
                </Text>
                <Text style={[typography.labelLg, styles.summaryValue]}>
                  {balance} coins
                </Text>
              </View>
            </View>
          </>
        ) : null}

        {outcome === 'summary' ? (
          <>
            <View style={styles.summaryCreator}>
              <Image
                source={{ uri: creator.photos[0] }}
                style={styles.avatarMd}
                resizeMode="cover"
              />
              <View style={styles.summaryNameRow}>
                <Text style={[typography.titleMd, styles.summaryCreatorName]}>
                  {creator.fullName}
                </Text>
                {creator.isVerified ? <VerifiedBadge size={18} /> : null}
              </View>
            </View>

            <Text style={[typography.headlineLg, styles.summaryHeadline]}>
              {isVideo
                ? 'Hope you enjoyed your conversation!'
                : 'Hope you had a great conversation!'}
            </Text>

            <View style={styles.summaryCard}>
              <View style={styles.summaryRow}>
                <Text style={[typography.bodyMd, styles.summaryLabel]}>
                  {isVideo ? 'Video duration' : 'Total duration'}
                </Text>
                <Text style={[typography.labelMd, styles.summaryValue]}>
                  {durationLabel}
                </Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={[typography.bodyMd, styles.summaryLabel]}>
                  Coins spent
                </Text>
                <Text style={[typography.labelMd, styles.summaryValue]}>
                  {coinsSpent} coins
                </Text>
              </View>
              <View style={styles.summaryDividerRow}>
                <Text style={[typography.bodyMd, styles.summaryLabel]}>
                  Remaining balance
                </Text>
                <Text style={[typography.labelMd, styles.summaryValue]}>
                  {balance} coins
                </Text>
              </View>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Rate this conversation"
              onPress={() => setFeedbackOpen(true)}
              style={({ pressed }) => [
                styles.rateBtn,
                pressed && styles.rateBtnPressed,
              ]}>
              <MaterialIcons
                name="star"
                size={18}
                color={colors.onPrimaryLight}
              />
              <Text style={[typography.labelMd, styles.rateBtnText]}>
                {feedbackSubmitted
                  ? 'Thanks for rating!'
                  : 'Rate this conversation'}
              </Text>
            </Pressable>
          </>
        ) : null}
      </ScrollView>

      <View style={styles.footer}>
        {outcome === 'busy' ? (
          <>
            <SoftButton
              label="Try Again Later"
              variant="primary"
              onPress={startOutgoingCall}
            />
            <SoftButton
              label="Send Message"
              variant="secondary"
              onPress={openChat}
            />
            <Pressable
              accessibilityRole="button"
              onPress={goDiscover}
              style={styles.textLinkBtn}>
              <Text style={[typography.labelMd, styles.textLink]}>
                Explore Other Creators
              </Text>
            </Pressable>
          </>
        ) : null}

        {outcome === 'unanswered' ? (
          <>
            <SoftButton
              label="Call Again"
              icon="phone"
              variant="primary"
              onPress={startOutgoingCall}
            />
            <SoftButton
              label="Send Message"
              variant="secondary"
              onPress={openChat}
            />
          </>
        ) : null}

        {outcome === 'insufficient_balance' ? (
          <>
            <SoftButton
              label="Recharge and Call Again"
              variant="primary"
              onPress={() => setRechargeOpen(true)}
            />
            <SoftButton
              label="Back to Chat"
              variant="secondary"
              onPress={openChat}
            />
          </>
        ) : null}

        {outcome === 'summary' ? (
          <>
            <SoftButton
              label={isVideo ? 'Video Call Again' : 'Call Again'}
              variant="primary"
              onPress={() => setConfirmCallOpen(true)}
            />
            <SoftButton
              label="Send Message"
              variant="secondary"
              onPress={openChat}
            />
            <Pressable
              accessibilityRole="button"
              onPress={goDiscover}
              style={styles.textLinkBtn}>
              <Text style={[typography.labelMd, styles.textLink]}>
                Back to Discover
              </Text>
            </Pressable>
          </>
        ) : null}
      </View>

      <ConversationFeedbackSheet
        visible={feedbackOpen}
        creatorName={creator.fullName}
        creatorAvatarUri={creator.photos[0]}
        mode={mode}
        onSubmit={() => {
          setFeedbackOpen(false);
          setFeedbackSubmitted(true);
          Alert.alert('Feedback submitted', 'Thank you for sharing your feedback.');
        }}
        onSkip={() => setFeedbackOpen(false)}
      />

      <QuickRechargeSheet
        visible={rechargeOpen}
        balance={balance}
        ratePerMin={callRate}
        mode={mode}
        onPurchase={coins => {
          addCoins(coins);
          setRechargeOpen(false);
          startOutgoingCall();
        }}
        onViewAllPackages={() => {
          setRechargeOpen(false);
          navigation.navigate('BuyCoins', { returnOrigin: 'call' });
        }}
        onClose={() => setRechargeOpen(false)}
      />

      <VoiceCallConfirmationSheet
        visible={confirmCallOpen}
        creator={creator}
        balance={balance}
        mode={mode}
        onStartCall={() => {
          setConfirmCallOpen(false);
          startOutgoingCall();
        }}
        onCancel={() => setConfirmCallOpen(false)}
      />
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surface,
    paddingHorizontal: space.pageMargin,
    paddingTop: space.lg,
    paddingBottom: space.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerSpacer: {
    height: 8,
  },
  center: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.lg,
    paddingVertical: space.lg,
  },
  badgeAvatarWrap: {
    position: 'relative',
    alignItems: 'center',
    marginBottom: space.xs,
  },
  avatarLg: {
    width: 144,
    height: 144,
    borderRadius: radii.pill,
    borderWidth: 4,
    borderColor: colors.surfaceCard,
    backgroundColor: colors.surfaceSecondary,
  },
  avatarMd: {
    width: 112,
    height: 112,
    borderRadius: radii.pill,
    borderWidth: 4,
    borderColor: colors.surfaceCard,
    backgroundColor: colors.surfaceSecondary,
  },
  busyPill: {
    position: 'absolute',
    bottom: -4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    paddingHorizontal: 12,
    paddingVertical: space.xs,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  busyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primaryDark,
  },
  busyText: {
    color: colors.onPrimaryLight,
  },
  noAnswerPill: {
    position: 'absolute',
    bottom: -4,
    paddingHorizontal: 12,
    paddingVertical: space.xs,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  noAnswerText: {
    color: colors.onSurfaceSecondary,
  },
  copyBlock: {
    alignItems: 'center',
    gap: space.sm,
    maxWidth: 320,
  },
  headline: {
    color: colors.onSurface,
    textAlign: 'center',
  },
  supporting: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  reassurancePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  reassuranceText: {
    color: colors.onSurface,
  },
  summaryCreator: {
    alignItems: 'center',
    gap: 12,
  },
  summaryNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
  },
  summaryCreatorName: {
    color: colors.onSurface,
  },
  summaryHeadline: {
    color: colors.onSurface,
    textAlign: 'center',
    maxWidth: 320,
  },
  summaryCard: {
    width: '100%',
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.md,
    gap: 10,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  summaryDividerRow: {
    paddingTop: space.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  summaryLabel: {
    color: colors.onSurfaceVariant,
  },
  summaryLabelBold: {
    color: colors.onSurface,
  },
  summaryValue: {
    color: colors.onSurface,
    fontVariant: ['tabular-nums'],
  },
  rateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
  },
  rateBtnPressed: {
    backgroundColor: colors.primary,
  },
  rateBtnText: {
    color: colors.onPrimaryLight,
  },
  footer: {
    gap: 10,
  },
  textLinkBtn: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textLink: {
    color: colors.onSurfaceVariant,
  },
});
