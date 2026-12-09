import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { SoftButton } from '../../components/SoftButton';
import { useProfileContext } from '../../context/ProfileContext';
import { useProfileSettings } from '../../context/ProfileSettingsContext';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'AccountDeletionSubmitted'
>;

/** Final confirmation screen after submitting an account deletion request. */
export function AccountDeletionSubmittedScreen(_props: Props) {
  const { clearProfile } = useProfileContext();
  const { email } = useProfileSettings();

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}>
      <View style={styles.center}>
        <View style={styles.iconCircle}>
          <MaterialIcons
            name="mark-email-read"
            size={32}
            color={colors.onPrimaryLight}
          />
        </View>

        <View style={styles.copy}>
          <Text style={[typography.headlineMd, styles.headline]}>
            Your account deletion request has been submitted.
          </Text>
          <Text style={[typography.bodyMd, styles.supporting]}>
            Your profile has been hidden immediately. All personal data will be
            permanently removed within 14 days.
          </Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={[typography.labelMd, styles.infoTitle]}>
            What happens next
          </Text>
          <Text style={[typography.bodySm, styles.infoBody]}>
            We&apos;ve sent a confirmation email to {email}. If you change your
            mind within 14 days, signing back in will cancel the deletion.
          </Text>
        </View>
      </View>

      <SoftButton
        label="Return to Welcome"
        variant="primary"
        onPress={() => {
          clearProfile().catch(() => {});
        }}
      />
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surface,
    paddingHorizontal: space.pageMargin,
    paddingVertical: 40,
    justifyContent: 'space-between',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    maxWidth: 310,
    alignItems: 'center',
    gap: 8,
  },
  headline: {
    color: colors.onSurface,
    textAlign: 'center',
  },
  supporting: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  infoCard: {
    width: '100%',
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.md,
    gap: 6,
  },
  infoTitle: {
    color: colors.onSurface,
  },
  infoBody: {
    color: colors.onSurfaceVariant,
  },
});
