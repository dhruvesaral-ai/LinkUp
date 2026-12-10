import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { IconCircleButton } from '../../components/IconCircleButton';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { SoftButton } from '../../components/SoftButton';
import { usePublishedPlan } from '../../hooks/usePricingCatalog';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

const coinIllustration = require('../../../assets/illustrations/coin-topup-illustration.png');

type Props = NativeStackScreenProps<RootStackParamList, 'HowCoinsWork'>;

const RATE_LABELS = [
  {
    icon: 'chat-bubble',
    label: 'Chat',
    key: 'chatCoinsPerMessage',
    unit: 'message',
  },
  {
    icon: 'photo-camera',
    label: 'Photo sharing',
    key: 'photoCoinsPerPhoto',
    unit: 'photo',
  },
  {
    icon: 'call',
    label: 'Voice call',
    key: 'voiceCoinsPerMinute',
    unit: 'minute',
  },
  {
    icon: 'videocam',
    label: 'Video call',
    key: 'videoCoinsPerMinute',
    unit: 'minute',
  },
] as const;

const RULES = [
  {
    icon: 'account-balance-wallet',
    title: 'Recharge anytime',
    body: 'Purchase coin packages whenever you need more balance—no subscriptions required.',
  },
  {
    icon: 'forum',
    title: 'Messages & photos',
    body: 'Coins are used when you send outgoing messages or share photos with creators.',
  },
  {
    icon: 'call',
    title: 'Voice & video calls',
    body: 'Connect face-to-face or over voice using per-minute coin rates.',
  },
  {
    icon: 'visibility',
    title: 'Prices shown beforehand',
    body: 'Vibelo sets platform-wide rates for conversations with creators.',
  },
  {
    icon: 'timer',
    title: 'Charged only after connecting',
    body: 'Ringing, unanswered, or busy calls never deduct coins from your wallet.',
  },
  {
    icon: 'lock',
    title: 'In-app only',
    body: 'Coins are exclusively for conversations inside Vibelo and cannot be withdrawn or transferred.',
  },
];

/** Educational screen explaining coin pricing, connect-only billing, and typical rates. */
export function HowCoinsWorkScreen({ navigation }: Props) {
  const { data: plan, failed, retry } = usePublishedPlan();
  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}
    >
      <View style={styles.header}>
        <IconCircleButton
          icon="arrow-left"
          accessibilityLabel="Back to My Wallet"
          onPress={() => navigation.goBack()}
        />
        <Text style={[typography.headlineMd, styles.headerTitle]}>
          How coins work
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.introBanner}>
          <View style={styles.bannerCoinWrap}>
            <Image
              source={coinIllustration}
              style={styles.bannerCoin}
              resizeMode="contain"
            />
          </View>
          <View style={styles.bannerCopy}>
            <Text style={[typography.titleMd, styles.bannerTitle]}>
              Transparent conversations
            </Text>
            <Text style={[typography.bodySm, styles.bannerDesc]}>
              You always see the exact coin rate before you send a message or
              start a call.
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[typography.titleMd, styles.sectionTitle]}>
            Platform rates
          </Text>
          <View style={styles.ratesCard}>
            {plan ? (
              RATE_LABELS.map((item, idx) => (
                <React.Fragment key={item.label}>
                  {idx > 0 ? <View style={styles.divider} /> : null}
                  <View style={styles.rateRow}>
                    <View style={styles.rateLeft}>
                      <View style={styles.rateIconWrap}>
                        <MaterialIcons
                          name={item.icon}
                          size={18}
                          color={colors.onSurfaceSecondary}
                        />
                      </View>
                      <Text style={[typography.labelMd, styles.rateLabel]}>
                        {item.label}
                      </Text>
                    </View>
                    <Text style={[typography.labelMd, styles.rateValue]}>
                      {plan[item.key]} coins / {item.unit}
                    </Text>
                  </View>
                </React.Fragment>
              ))
            ) : failed ? (
              <SoftButton label="Retry loading rates" onPress={retry} />
            ) : (
              <Text style={typography.bodySm}>
                {plan === null
                  ? 'Rates haven’t been published yet.'
                  : 'Loading rates…'}
              </Text>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[typography.titleMd, styles.sectionTitle]}>
            Good to know
          </Text>
          <View style={styles.rulesList}>
            {RULES.map(rule => (
              <View key={rule.title} style={styles.ruleCard}>
                <View style={styles.ruleIconWrap}>
                  <MaterialIcons
                    name={rule.icon}
                    size={18}
                    color={colors.onPrimaryLight}
                  />
                </View>
                <View style={styles.ruleCopy}>
                  <Text style={[typography.labelMd, styles.ruleTitle]}>
                    {rule.title}
                  </Text>
                  <Text style={[typography.bodySm, styles.ruleBody]}>
                    {rule.body}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        <SoftButton
          label="Get More Coins"
          variant="primary"
          onPress={() => navigation.navigate('BuyCoins')}
        />
      </ScrollView>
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
    gap: 12,
    paddingHorizontal: space.pageMargin,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    color: colors.onSurface,
  },
  content: {
    paddingHorizontal: space.pageMargin,
    paddingTop: space.md,
    paddingBottom: space.xl,
    gap: space.section,
  },
  introBanner: {
    borderRadius: radii.xl,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  bannerCoinWrap: {
    width: 48,
    height: 48,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  bannerCoin: {
    width: 40,
    height: 40,
  },
  bannerCopy: {
    flex: 1,
    gap: 2,
  },
  bannerTitle: {
    color: colors.onPrimaryLight,
  },
  bannerDesc: {
    color: colors.onPrimaryLight,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    color: colors.onSurface,
  },
  ratesCard: {
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  rateRow: {
    paddingHorizontal: space.md,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  rateLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rateIconWrap: {
    width: 36,
    height: 36,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rateLabel: {
    color: colors.onSurface,
  },
  rateValue: {
    color: colors.onSurface,
    fontVariant: ['tabular-nums'],
  },
  rulesList: {
    gap: 10,
  },
  ruleCard: {
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.md,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  ruleIconWrap: {
    width: 36,
    height: 36,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ruleCopy: {
    flex: 1,
    gap: 2,
  },
  ruleTitle: {
    color: colors.onSurface,
  },
  ruleBody: {
    color: colors.onSurfaceVariant,
  },
});
