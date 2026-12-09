import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { colors, radii, space, typography } from '../../theme/tokens';
import { IconCircleButton } from '../IconCircleButton';
import { ScreenSafeArea } from '../ScreenSafeArea';
import { SoftButton } from '../SoftButton';
import { VibeloLogo } from '../VibeloLogo';

export type SystemStateKind =
  | 'offline'
  | 'error'
  | 'server_unavailable'
  | 'maintenance'
  | 'required_update'
  | 'sign_in_failed'
  | 'profile_unavailable';

type Props = {
  kind: SystemStateKind;
  estimatedBackText?: string;
  requiredVersionText?: string;
  onPrimary?: () => void;
  onSecondary?: () => void;
  onTertiary?: () => void;
  onBack?: () => void;
};

/** Full-screen reusable state for Offline, Generic Error, Server Unavailable, Maintenance, Required Update, Sign-In Failure, and Profile Unavailable. */
export function SystemStateView({
  kind,
  estimatedBackText,
  requiredVersionText = 'Version 2.4.0 required',
  onPrimary,
  onSecondary,
  onTertiary,
  onBack,
}: Props) {
  const config = getSystemConfig(kind);

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}>
      <View style={styles.topBar}>
        {config.showBack && onBack ? (
          <IconCircleButton
            icon="arrow-left"
            accessibilityLabel="Back"
            onPress={onBack}
          />
        ) : (
          <View style={styles.spacer40} />
        )}
        {config.showLogo ? <VibeloLogo width={110} /> : <View />}
        <View style={styles.spacer40} />
      </View>

      <View style={styles.center}>
        <View
          style={[
            styles.iconCircle,
            kind === 'profile_unavailable' && styles.neutralCircle,
            kind === 'required_update' && styles.roundedRect,
          ]}>
          <MaterialIcons
            name={config.icon}
            size={42}
            color={
              kind === 'profile_unavailable'
                ? colors.onSurfaceSecondary
                : colors.primaryDark
            }
          />
        </View>

        <View style={styles.copy}>
          <Text style={[typography.headlineMd, styles.title]}>
            {config.title}
          </Text>
          <Text style={[typography.bodyMd, styles.body]}>{config.body}</Text>
        </View>

        {kind === 'maintenance' && estimatedBackText ? (
          <View style={styles.etaPill}>
            <MaterialIcons
              name="schedule"
              size={16}
              color={colors.primaryDark}
            />
            <Text style={[typography.labelSm, styles.etaText]}>
              {estimatedBackText}
            </Text>
          </View>
        ) : null}

        <View style={styles.actions}>
          {onPrimary ? (
            <SoftButton
              label={config.primaryLabel}
              variant="primary"
              onPress={onPrimary}
            />
          ) : null}
          {config.secondaryLabel && onSecondary ? (
            <SoftButton
              label={config.secondaryLabel}
              variant="secondary"
              onPress={onSecondary}
            />
          ) : null}
          {config.tertiaryLabel && onTertiary ? (
            <SoftButton
              label={config.tertiaryLabel}
              variant="text"
              onPress={onTertiary}
            />
          ) : null}
        </View>
      </View>

      <View style={styles.footer}>
        {kind === 'required_update' ? (
          <Text style={[typography.bodySm, styles.versionNote]}>
            {requiredVersionText}
          </Text>
        ) : null}
      </View>
    </ScreenSafeArea>
  );
}

function getSystemConfig(kind: SystemStateKind) {
  switch (kind) {
    case 'offline':
      return {
        showBack: true,
        showLogo: false,
        icon: 'wifi-off',
        title: "Looks like you're offline.",
        body: 'Check your internet connection and try again.',
        primaryLabel: 'Try Again',
      };
    case 'error':
      return {
        showBack: true,
        showLogo: false,
        icon: 'error-outline',
        title: 'Something went wrong.',
        body: "We couldn't load this right now. Please try again.",
        primaryLabel: 'Try Again',
        secondaryLabel: 'Back',
      };
    case 'server_unavailable':
      return {
        showBack: true,
        showLogo: true,
        icon: 'cloud-off',
        title: "We'll be back shortly.",
        body: 'Our servers are taking a quick breather. Your conversations and coin balance are safe.',
        primaryLabel: 'Try Again',
        secondaryLabel: 'Contact Support',
      };
    case 'maintenance':
      return {
        showBack: true,
        showLogo: true,
        icon: 'build-circle',
        title: "We're making Vibelo better.",
        body: "We're doing a quick scheduled update to keep your calls and chats running smoothly.",
        primaryLabel: 'Check Again',
      };
    case 'required_update':
      return {
        showBack: false,
        showLogo: true,
        icon: 'system-update',
        title: "It's time for an update.",
        body: 'This version of Vibelo is no longer supported. Update to the latest version to keep chatting and calling safely.',
        primaryLabel: 'Update App',
      };
    case 'sign_in_failed':
      return {
        showBack: true,
        showLogo: true,
        icon: 'no-accounts',
        title: "We couldn't sign you in.",
        body: "Google sign-in didn't finish properly. Please try again or return to the welcome screen.",
        primaryLabel: 'Try Again',
        secondaryLabel: 'Back to Welcome',
        tertiaryLabel: 'Contact Support',
      };
    case 'profile_unavailable':
      return {
        showBack: true,
        showLogo: false,
        icon: 'person-off',
        title: 'This profile is unavailable.',
        body: "This creator's profile is currently not visible. You can discover other verified creators to talk to.",
        primaryLabel: 'Explore Other Creators',
      };
  }
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surface,
    paddingHorizontal: space.pageMargin,
    paddingBottom: space.md,
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  spacer40: {
    width: 40,
    height: 40,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.lg,
  },
  iconCircle: {
    width: 108,
    height: 108,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  neutralCircle: {
    backgroundColor: colors.surfaceSecondary,
  },
  roundedRect: {
    borderRadius: radii.xl,
  },
  copy: {
    alignItems: 'center',
    gap: space.xs,
    maxWidth: 295,
  },
  title: {
    color: colors.onSurface,
    textAlign: 'center',
  },
  body: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  etaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  etaText: {
    color: colors.onPrimaryLight,
  },
  actions: {
    width: '100%',
    maxWidth: 270,
    gap: space.sm,
  },
  footer: {
    minHeight: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  versionNote: {
    color: colors.onSurfaceVariant,
  },
});
