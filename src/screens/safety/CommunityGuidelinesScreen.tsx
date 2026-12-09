import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { IconCircleButton } from '../../components/IconCircleButton';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'CommunityGuidelines'>;

const GUIDELINES: Array<{
  id: string;
  icon: string;
  title: string;
  body: string;
}> = [
  {
    id: 'respect',
    icon: 'favorite-border',
    title: 'Respectful communication',
    body: 'Treat creators and members with courtesy and kindness in every message and call.',
  },
  {
    id: 'consent',
    icon: 'handshake',
    title: 'Consent and personal boundaries',
    body: 'Always respect when someone declines a topic, photo, or call request.',
  },
  {
    id: 'harassment',
    icon: 'do-not-disturb-on',
    title: 'Harassment and abusive behaviour',
    body: 'Hate speech, threats, bullying, or repeated unwanted contact are strictly prohibited.',
  },
  {
    id: 'sexual',
    icon: 'visibility-off',
    title: 'Prohibited sexual or explicit content',
    body: 'Nudity, sexually explicit imagery, or non-consensual sexual content is not allowed on Vibelo.',
  },
  {
    id: 'fraud',
    icon: 'person-off',
    title: 'Fraud and impersonation',
    body: 'Do not impersonate another person, create fake accounts, or mislead others for gain.',
  },
  {
    id: 'privacy',
    icon: 'lock-outline',
    title: 'Personal information and privacy',
    body: 'Never share, record, or distribute another person’s private photos, calls, or contact details.',
  },
  {
    id: 'off-platform',
    icon: 'payments',
    title: 'Off-platform payment requests',
    body: 'Soliciting or sending payments outside Vibelo’s coin wallet violates platform rules.',
  },
  {
    id: 'age',
    icon: 'badge',
    title: 'Age restrictions (18+)',
    body: 'Only adults aged 18 or older may use Vibelo. Suspected underage accounts are removed immediately.',
  },
  {
    id: 'enforcement',
    icon: 'gavel',
    title: 'Reporting and enforcement',
    body: 'Violations may result in warnings, temporary restrictions, or permanent account removal.',
  },
];

export function CommunityGuidelinesScreen({ navigation }: Props) {
  const [expandedId, setExpandedId] = useState<string | null>('respect');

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
          Community guidelines
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.noticeCard}>
          <View style={styles.agePill}>
            <Text style={[typography.labelSm, styles.ageText]}>18+</Text>
          </View>
          <Text style={[typography.bodySm, styles.noticeBody]}>
            Vibelo is an 18+ social conversation platform. Everyone here agrees
            to keep interactions respectful, safe, and lawful.
          </Text>
        </View>

        <View style={styles.listCard}>
          {GUIDELINES.map((item, idx) => {
            const expanded = expandedId === item.id;
            return (
              <React.Fragment key={item.id}>
                {idx > 0 ? <View style={styles.divider} /> : null}
                <View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ expanded }}
                    onPress={() =>
                      setExpandedId(prev =>
                        prev === item.id ? null : item.id,
                      )
                    }
                    style={({ pressed }) => [
                      styles.row,
                      pressed && styles.pressed,
                    ]}>
                    <View style={styles.rowLeft}>
                      <MaterialIcons
                        name={item.icon}
                        size={20}
                        color={colors.onSurfaceVariant}
                      />
                      <Text style={[typography.labelMd, styles.rowTitle]}>
                        {item.title}
                      </Text>
                    </View>
                    <MaterialIcons
                      name={expanded ? 'expand-less' : 'expand-more'}
                      size={22}
                      color={colors.onSurfaceVariant}
                    />
                  </Pressable>
                  {expanded ? (
                    <View style={styles.bodyWrap}>
                      <Text style={[typography.bodySm, styles.bodyText]}>
                        {item.body}
                      </Text>
                    </View>
                  ) : null}
                </View>
              </React.Fragment>
            );
          })}
        </View>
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
    gap: space.lg,
  },
  noticeCard: {
    borderRadius: radii.xl,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.md,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.sm,
  },
  agePill: {
    width: 36,
    height: 36,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ageText: {
    color: colors.onPrimary,
  },
  noticeBody: {
    flex: 1,
    color: colors.onPrimaryLight,
  },
  listCard: {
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    paddingHorizontal: space.md,
    paddingVertical: 15,
  },
  rowLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowTitle: {
    flex: 1,
    color: colors.onSurface,
  },
  bodyWrap: {
    paddingHorizontal: space.md,
    paddingBottom: 14,
  },
  bodyText: {
    color: colors.onSurfaceVariant,
  },
  pressed: {
    opacity: 0.85,
  },
});
