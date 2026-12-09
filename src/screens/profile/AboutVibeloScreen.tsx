import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { IconCircleButton } from '../../components/IconCircleButton';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { VibeloLogo } from '../../components/VibeloLogo';
import { APP_VERSION } from '../../context/ProfileSettingsContext';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'AboutVibelo'>;

/** Minimal brand information screen displaying logo, mission, app version, legal info, and support. */
export function AboutVibeloScreen({ navigation }: Props) {
  const showDocument = (title: string, summary: string) => {
    Alert.alert(title, summary);
  };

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
          About Vibelo
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.brandCard}>
          <VibeloLogo width={140} />
          <View style={styles.brandCopy}>
            <Text style={[typography.titleLg, styles.tagline]}>
              Good conversations. Better connections.
            </Text>
            <Text style={[typography.bodyMd, styles.desc]}>
              Vibelo is a warm, safe social companionship space to discover
              verified creators and connect through private messages, voice
              calls, and video calls.
            </Text>
          </View>
          <View style={styles.versionPill}>
            <Text style={[typography.labelSm, styles.versionText]}>
              Version {APP_VERSION}
            </Text>
          </View>
        </View>

        <View style={styles.linksCard}>
          <AboutLinkRow
            icon="description"
            label="Terms & conditions"
            onPress={() =>
              showDocument(
                'Terms & conditions',
                'Coins are used exclusively for conversations inside Vibelo. All rates are disclosed transparently before any paid action.',
              )
            }
          />
          <View style={styles.divider} />
          <AboutLinkRow
            icon="policy"
            label="Privacy policy"
            onPress={() =>
              showDocument(
                'Privacy policy',
                'Your conversations and personal details remain protected. Exact GPS coordinates are never shown publicly.',
              )
            }
          />
          <View style={styles.divider} />
          <AboutLinkRow
            icon="gavel"
            label="Community guidelines"
            onPress={() => navigation.navigate('CommunityGuidelines')}
          />
          <View style={styles.divider} />
          <AboutLinkRow
            icon="support-agent"
            label="Contact support"
            onPress={() => navigation.navigate('HelpSupportCentre')}
          />
          <View style={styles.divider} />
          <AboutLinkRow
            icon="palette"
            label="Design system & component kit"
            onPress={() => navigation.navigate('DesignSystem')}
          />
        </View>
      </ScrollView>
    </ScreenSafeArea>
  );
}

function AboutLinkRow({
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
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
      <View style={styles.rowLeft}>
        <MaterialIcons name={icon} size={20} color={colors.onSurfaceVariant} />
        <Text style={[typography.labelMd, styles.rowLabel]}>{label}</Text>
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
    paddingTop: space.lg,
    paddingBottom: space.xl,
    gap: space.section,
  },
  brandCard: {
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 24,
    alignItems: 'center',
    gap: 12,
  },
  brandCopy: {
    alignItems: 'center',
    gap: 6,
  },
  tagline: {
    color: colors.onSurface,
    textAlign: 'center',
  },
  desc: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  versionPill: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSecondary,
  },
  versionText: {
    color: colors.onSurfaceSecondary,
    fontVariant: ['tabular-nums'],
  },
  linksCard: {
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
  },
  rowPressed: {
    backgroundColor: colors.surfaceSecondary,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowLabel: {
    color: colors.onSurface,
  },
});
