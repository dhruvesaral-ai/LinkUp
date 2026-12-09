import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { IconCircleButton } from '../../components/IconCircleButton';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import {
  type PrivacySettingsState,
  useProfileSettings,
} from '../../context/ProfileSettingsContext';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'PrivacySafety'>;

const PRIVACY_TOGGLES: {
  key: keyof PrivacySettingsState;
  title: string;
  description: string;
}[] = [
  {
    key: 'showOnlineStatus',
    title: 'Show online status',
    description: "Let creators see when you're active.",
  },
  {
    key: 'showLastSeen',
    title: 'Show last seen',
    description: 'Display when you were last on Vibelo.',
  },
  {
    key: 'allowIncomingVoiceCalls',
    title: 'Allow incoming voice calls',
    description: "Receive voice calls from creators you've chatted with.",
  },
  {
    key: 'allowIncomingVideoCalls',
    title: 'Allow incoming video calls',
    description: "Receive video calls from creators you've chatted with.",
  },
  {
    key: 'showReadReceipts',
    title: 'Show read receipts',
    description: "Let creators know when you've read their message.",
  },
];

/** Privacy & Safety preferences controlling online visibility, incoming calls, and moderation tools. */
export function PrivacySafetyScreen({ navigation }: Props) {
  const { privacy, togglePrivacy } = useProfileSettings();

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}>
      <View style={styles.header}>
        <IconCircleButton
          icon="arrow-left"
          accessibilityLabel="Back to Profile"
          onPress={() => navigation.goBack()}
        />
        <Text style={[typography.headlineMd, styles.headerTitle]}>
          Privacy &amp; safety
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={[typography.titleMd, styles.sectionTitle]}>
            Visibility &amp; calls
          </Text>
          <View style={styles.card}>
            {PRIVACY_TOGGLES.map((item, idx) => {
              const value = privacy[item.key];
              return (
                <React.Fragment key={item.key}>
                  {idx > 0 ? <View style={styles.divider} /> : null}
                  <View style={styles.toggleRow}>
                    <View style={styles.toggleCopy}>
                      <Text style={[typography.labelMd, styles.rowTitle]}>
                        {item.title}
                      </Text>
                      <Text style={[typography.bodySm, styles.rowDesc]}>
                        {item.description}
                      </Text>
                    </View>
                    <Switch
                      accessibilityLabel={item.title}
                      value={value}
                      onValueChange={() => togglePrivacy(item.key)}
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

        <View style={styles.section}>
          <Text style={[typography.titleMd, styles.sectionTitle]}>
            Safety &amp; moderation
          </Text>
          <View style={styles.card}>
            <LinkRow
              icon="block"
              label="Blocked accounts"
              onPress={() => navigation.navigate('BlockedAccounts')}
            />
            <View style={styles.divider} />
            <LinkRow
              icon="gavel"
              label="Community guidelines"
              onPress={() => navigation.navigate('CommunityGuidelines')}
            />
            <View style={styles.divider} />
            <LinkRow
              icon="flag"
              label="Report a safety concern"
              onPress={() =>
                navigation.navigate('ContactSupport', {
                  initialCategory: 'Privacy & safety',
                })
              }
            />
          </View>
        </View>
      </ScrollView>
    </ScreenSafeArea>
  );
}

function LinkRow({
  icon,
  label,
  onPress,
}: {
  icon: string;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.linkRow,
        pressed && styles.linkRowPressed,
      ]}>
      <View style={styles.linkLeft}>
        <MaterialIcons name={icon} size={20} color={colors.onSurfaceVariant} />
        <Text style={[typography.labelMd, styles.rowTitle]}>{label}</Text>
      </View>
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
  toggleRow: {
    paddingHorizontal: space.md,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  toggleCopy: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    color: colors.onSurface,
  },
  rowDesc: {
    color: colors.onSurfaceVariant,
  },
  linkRow: {
    paddingHorizontal: space.md,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  linkRowPressed: {
    backgroundColor: colors.surfaceSecondary,
  },
  linkLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
});
