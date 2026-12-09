import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { IconCircleButton } from '../../components/IconCircleButton';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import {
  type NotificationPreferencesState,
  useCallsNotifications,
} from '../../context/CallsNotificationsContext';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'NotificationPreferences'>;

type PrefRowDef = {
  key: keyof NotificationPreferencesState;
  label: string;
  subtitle?: string;
};

const SECTIONS: { title: string; items: PrefRowDef[] }[] = [
  {
    title: 'Communication',
    items: [
      { key: 'newMessages', label: 'New messages' },
      { key: 'incomingVoiceCalls', label: 'Incoming voice calls' },
      { key: 'incomingVideoCalls', label: 'Incoming video calls' },
      { key: 'missedCalls', label: 'Missed calls' },
    ],
  },
  {
    title: 'Creator activity',
    items: [
      { key: 'favouriteCreatorsOnline', label: 'Favourite creators online' },
      {
        key: 'creatorAvailabilityReminders',
        label: 'Creator availability reminders',
      },
    ],
  },
  {
    title: 'Wallet',
    items: [
      {
        key: 'coinPurchaseConfirmations',
        label: 'Coin purchase confirmations',
      },
      { key: 'refundUpdates', label: 'Refund updates' },
      { key: 'lowBalanceReminders', label: 'Low balance reminders' },
    ],
  },
  {
    title: 'Other',
    items: [
      { key: 'platformAnnouncements', label: 'Platform announcements' },
      {
        key: 'offersAndPromotions',
        label: 'Offers and promotions',
        subtitle: 'Optional coin bundle highlights',
      },
    ],
  },
];

/** Grouped notification settings allowing independent control including promotions opt-out. */
export function NotificationPreferencesScreen({ navigation }: Props) {
  const { preferences, togglePreference } = useCallsNotifications();

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}>
      <View style={styles.header}>
        <IconCircleButton
          icon="arrow-left"
          accessibilityLabel="Back to Notifications"
          onPress={() => navigation.goBack()}
        />
        <Text style={[typography.headlineMd, styles.headerTitle]}>
          Notification preferences
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        {SECTIONS.map(section => (
          <View key={section.title} style={styles.section}>
            <Text style={[typography.titleMd, styles.sectionTitle]}>
              {section.title}
            </Text>

            <View style={styles.card}>
              {section.items.map((item, idx) => {
                const value = preferences[item.key];
                return (
                  <React.Fragment key={item.key}>
                    {idx > 0 ? <View style={styles.divider} /> : null}
                    <View style={styles.row}>
                      <View style={styles.rowCopy}>
                        <Text style={[typography.labelMd, styles.rowLabel]}>
                          {item.label}
                        </Text>
                        {item.subtitle ? (
                          <Text style={[typography.bodySm, styles.rowSub]}>
                            {item.subtitle}
                          </Text>
                        ) : null}
                      </View>
                      <Switch
                        accessibilityLabel={item.label}
                        value={value}
                        onValueChange={() => togglePreference(item.key)}
                        trackColor={{
                          false: colors.surfaceSecondary,
                          true: colors.primary,
                        }}
                        thumbColor={
                          value ? colors.onPrimary : colors.onSurfaceVariant
                        }
                      />
                    </View>
                  </React.Fragment>
                );
              })}
            </View>
          </View>
        ))}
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
  section: {
    gap: 10,
  },
  sectionTitle: {
    color: colors.onSurface,
  },
  card: {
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
    paddingHorizontal: space.md,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  rowCopy: {
    flex: 1,
    gap: 2,
  },
  rowLabel: {
    color: colors.onSurface,
  },
  rowSub: {
    color: colors.onSurfaceVariant,
  },
});
