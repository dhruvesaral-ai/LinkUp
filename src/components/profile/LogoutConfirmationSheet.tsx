import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { BottomSheetModal } from '../BottomSheetModal';
import { SoftButton } from '../SoftButton';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = {
  visible: boolean;
  onLogout: () => void;
  onStay: () => void;
};

/** Reassuring logout confirmation bottom sheet preserving account and coin balance. */
export function LogoutConfirmationSheet({ visible, onLogout, onStay }: Props) {
  return (
    <BottomSheetModal visible={visible} onClose={onStay}>
      <View style={styles.hero}>
        <View style={styles.iconCircle}>
          <MaterialIcons
            name="logout"
            size={28}
            color={colors.onPrimaryLight}
          />
        </View>
        <View style={styles.copy}>
          <Text style={[typography.headlineMd, styles.headline]}>
            See you soon?
          </Text>
          <Text style={[typography.bodyMd, styles.supporting]}>
            You can sign back in anytime to continue your conversations.
          </Text>
        </View>
      </View>

      <View style={styles.noteBox}>
        <Text style={[typography.bodySm, styles.noteText]}>
          Logging out keeps your account, chat history, and coin balance safe.
        </Text>
      </View>

      <View style={styles.actions}>
        <SoftButton label="Log Out" variant="primary" onPress={onLogout} />
        <SoftButton label="Stay Here" variant="secondary" onPress={onStay} />
      </View>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    gap: space.md,
    paddingTop: space.xs,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    alignItems: 'center',
    gap: 6,
    maxWidth: 290,
  },
  headline: {
    color: colors.onSurface,
    textAlign: 'center',
  },
  supporting: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  noteBox: {
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceSecondary,
    paddingHorizontal: space.md,
    paddingVertical: 12,
  },
  noteText: {
    color: colors.onSurfaceSecondary,
    textAlign: 'center',
  },
  actions: {
    gap: 10,
  },
});
