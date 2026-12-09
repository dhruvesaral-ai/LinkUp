import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { colors, radii, space, typography } from '../../theme/tokens';
import { BottomSheetModal } from '../BottomSheetModal';
import { GoogleSignInButton } from '../GoogleSignInButton';

type Props = {
  visible: boolean;
  loading?: boolean;
  destinationHint?: string;
  onContinueWithGoogle: () => void;
  onDismiss?: () => void;
};

/** Bottom sheet shown when user auth expires, preserving intended post-auth destination. */
export function SessionExpiredSheet({
  visible,
  loading = false,
  destinationHint,
  onContinueWithGoogle,
  onDismiss,
}: Props) {
  return (
    <BottomSheetModal visible={visible} onClose={onDismiss ?? (() => {})}>
      <View style={styles.hero}>
        <View style={styles.iconCircle}>
          <MaterialIcons
            name="lock-clock"
            size={28}
            color={colors.primaryDark}
          />
        </View>
        <Text style={[typography.titleLg, styles.title]}>
          Let&apos;s get you signed back in.
        </Text>
        <Text style={[typography.bodyMd, styles.body]}>
          {destinationHint
            ? `For your security, your session ended. Sign back in to return to ${destinationHint}.`
            : 'For your security, your session ended. Sign back in to pick up right where you left off.'}
        </Text>
      </View>

      <View style={styles.googleBtn}>
        <GoogleSignInButton loading={loading} onPress={onContinueWithGoogle} />
      </View>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    gap: space.sm,
    paddingTop: space.xs,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  title: {
    color: colors.onSurface,
    textAlign: 'center',
  },
  body: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    maxWidth: 300,
  },
  googleBtn: {
    marginTop: space.xs,
  },
});
