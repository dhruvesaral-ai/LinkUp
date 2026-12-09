import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { colors, radii, space, typography } from '../../theme/tokens';
import { SoftButton } from '../SoftButton';

export type PermissionKind =
  | 'camera'
  | 'microphone'
  | 'notifications'
  | 'location'
  | 'photos';

export const PERMISSION_CONFIG: Record<
  PermissionKind,
  {
    icon: string;
    askTitle: string;
    askDesc: string;
    askCta: string;
    deniedTitle: string;
    deniedDesc: string;
  }
> = {
  camera: {
    icon: 'videocam',
    askTitle: 'Allow camera access',
    askDesc:
      'Enable your camera so you can enjoy face-to-face video calls with creators.',
    askCta: 'Allow Camera',
    deniedTitle: 'Camera access is off',
    deniedDesc:
      'Camera permission was denied. Open your device Settings to enable it for video calls.',
  },
  microphone: {
    icon: 'mic',
    askTitle: 'Allow microphone access',
    askDesc:
      'Let creators hear you clearly during voice and video calls.',
    askCta: 'Allow Microphone',
    deniedTitle: 'Microphone access is off',
    deniedDesc:
      'Microphone permission was denied. Open your device Settings to enable audio for calls.',
  },
  notifications: {
    icon: 'notifications',
    askTitle: 'Stay in the loop',
    askDesc:
      'Get notified when creators reply to your messages or come online.',
    askCta: 'Allow Notifications',
    deniedTitle: 'Notifications are off',
    deniedDesc:
      'Notification permission was denied. Open your device Settings to turn alerts back on.',
  },
  location: {
    icon: 'location-on',
    askTitle: 'Personalize your Discover',
    askDesc:
      'Share your approximate location to discover creators and languages near you.',
    askCta: 'Allow Location',
    deniedTitle: 'Location access is off',
    deniedDesc:
      'Location permission was denied. Open your device Settings to enable nearby recommendations.',
  },
  photos: {
    icon: 'photo-library',
    askTitle: 'Allow photo access',
    askDesc:
      'Choose photos from your gallery to share in private chats or update your profile.',
    askCta: 'Allow Photos',
    deniedTitle: 'Photo access is off',
    deniedDesc:
      'Photo library permission was denied. Open your device Settings to share photos.',
  },
};

type Props = {
  kind: PermissionKind;
  permanentlyDenied?: boolean;
  onEnableOrSettings: () => void;
  onNotNow?: () => void;
};

/** Unified permission prompt covering Camera, Microphone, Notifications, Location, and Photos. */
export function PermissionPromptView({
  kind,
  permanentlyDenied = false,
  onEnableOrSettings,
  onNotNow,
}: Props) {
  const cfg = PERMISSION_CONFIG[kind];

  return (
    <View style={styles.wrap}>
      <View style={styles.iconCircle}>
        <MaterialIcons name={cfg.icon} size={40} color={colors.primaryDark} />
      </View>

      <View style={styles.badge}>
        <Text style={[typography.labelSm, styles.badgeText]}>
          {permanentlyDenied ? 'Permanently denied' : 'Permission needed'}
        </Text>
      </View>

      <View style={styles.copy}>
        <Text style={[typography.headlineMd, styles.title]}>
          {permanentlyDenied ? cfg.deniedTitle : cfg.askTitle}
        </Text>
        <Text style={[typography.bodyMd, styles.body]}>
          {permanentlyDenied ? cfg.deniedDesc : cfg.askDesc}
        </Text>
      </View>

      <View style={styles.actions}>
        <SoftButton
          label={permanentlyDenied ? 'Open Settings' : cfg.askCta}
          variant="primary"
          onPress={onEnableOrSettings}
        />
        {onNotNow ? (
          <SoftButton label="Not Now" variant="secondary" onPress={onNotNow} />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
    gap: space.md,
  },
  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  badgeText: {
    color: colors.onSurfaceSecondary,
  },
  copy: {
    alignItems: 'center',
    gap: 6,
    maxWidth: 290,
  },
  title: {
    color: colors.onSurface,
    textAlign: 'center',
  },
  body: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  actions: {
    width: '100%',
    maxWidth: 270,
    gap: space.sm,
    marginTop: space.xs,
  },
});
