import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { IconCircleButton } from '../../components/IconCircleButton';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'SafetyCentre'>;

const SAFETY_TIPS: Array<{ icon: string; title: string; body: string }> = [
  {
    icon: 'lock-outline',
    title: 'Protect your personal information',
    body: 'Keep your phone number, home address, and financial details private.',
  },
  {
    icon: 'visibility',
    title: 'Recognize suspicious behaviour',
    body: 'Be cautious of anyone pressuring you to move off Vibelo or share personal links.',
  },
  {
    icon: 'monetization-on',
    title: 'Keep payments inside Vibelo',
    body: 'Never send money or UPI transfers outside the in-app coin wallet.',
  },
  {
    icon: 'tune',
    title: 'Stay in control of your conversations',
    body: 'You can end any call or leave any chat immediately whenever you choose.',
  },
  {
    icon: 'flag',
    title: 'Report inappropriate behaviour',
    body: 'Reporting is free, private, and reviewed by our moderation team.',
  },
  {
    icon: 'block',
    title: 'Block unwanted interactions',
    body: 'Blocked accounts cannot message, call, or appear in your recommendations.',
  },
];

export function SafetyCentreScreen({ navigation }: Props) {
  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}>
      <View style={styles.header}>
        <IconCircleButton
          icon="arrow-left"
          accessibilityLabel="Back"
          onPress={() => navigation.goBack()}
        />
        <Text style={[typography.headlineMd, styles.headerTitle]}>
          Safety centre
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.heroBanner}>
          <View style={styles.heroIconWrap}>
            <MaterialIcons
              name="verified-user"
              size={30}
              color={colors.onPrimaryLight}
            />
          </View>
          <View style={styles.heroCopy}>
            <Text style={[typography.headlineMd, styles.heroTitle]}>
              Your safety comes first.
            </Text>
            <Text style={[typography.bodySm, styles.heroSub]}>
              Simple practices to keep your conversations comfortable.
            </Text>
          </View>
        </View>

        <View style={styles.tipsSection}>
          {SAFETY_TIPS.map(tip => (
            <View key={tip.title} style={styles.tipCard}>
              <View style={styles.tipIcon}>
                <MaterialIcons
                  name={tip.icon}
                  size={18}
                  color={colors.onPrimaryLight}
                />
              </View>
              <View style={styles.tipCopy}>
                <Text style={[typography.labelMd, styles.tipTitle]}>
                  {tip.title}
                </Text>
                <Text style={[typography.bodySm, styles.tipBody]}>
                  {tip.body}
                </Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.shortcutsCard}>
          <ShortcutRow
            label="Privacy settings"
            onPress={() => navigation.navigate('PrivacySafety')}
          />
          <View style={styles.divider} />
          <ShortcutRow
            label="Blocked accounts"
            onPress={() => navigation.navigate('BlockedAccounts')}
          />
          <View style={styles.divider} />
          <ShortcutRow
            label="Community guidelines"
            onPress={() => navigation.navigate('CommunityGuidelines')}
          />
          <View style={styles.divider} />
          <ShortcutRow
            label="Report a safety concern"
            onPress={() =>
              navigation.navigate('ContactSupport', {
                initialCategory: 'Privacy & safety',
              })
            }
          />
        </View>
      </ScrollView>
    </ScreenSafeArea>
  );
}

function ShortcutRow({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.shortcutRow, pressed && styles.pressed]}>
      <Text style={[typography.labelMd, styles.shortcutLabel]}>{label}</Text>
      <MaterialIcons
        name="chevron-right"
        size={20}
        color={colors.onSurfaceVariant}
      />
    </Pressable>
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
    gap: space.lg,
  },
  heroBanner: {
    borderRadius: radii.xl,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  heroIconWrap: {
    width: 60,
    height: 60,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCopy: {
    flex: 1,
    gap: 2,
  },
  heroTitle: {
    color: colors.onPrimaryLight,
  },
  heroSub: {
    color: colors.onPrimaryLight,
  },
  tipsSection: {
    gap: 10,
  },
  tipCard: {
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.md,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.sm,
  },
  tipIcon: {
    width: 36,
    height: 36,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipCopy: {
    flex: 1,
    gap: 2,
  },
  tipTitle: {
    color: colors.onSurface,
  },
  tipBody: {
    color: colors.onSurfaceVariant,
  },
  shortcutsCard: {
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
  shortcutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.md,
    paddingVertical: 15,
  },
  shortcutLabel: {
    color: colors.onSurface,
  },
  pressed: {
    opacity: 0.85,
  },
});
