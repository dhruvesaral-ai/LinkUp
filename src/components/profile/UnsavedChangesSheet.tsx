import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { BottomSheetModal } from '../BottomSheetModal';
import { SoftButton } from '../SoftButton';
import { colors, space, typography } from '../../theme/tokens';

type Props = {
  visible: boolean;
  onKeepEditing: () => void;
  onDiscard: () => void;
};

/** Reusable confirmation sheet preventing accidental loss of unsaved profile changes. */
export function UnsavedChangesSheet({
  visible,
  onKeepEditing,
  onDiscard,
}: Props) {
  return (
    <BottomSheetModal visible={visible} onClose={onKeepEditing}>
      <View style={styles.hero}>
        <View style={styles.iconCircle}>
          <MaterialIcons
            name="edit-note"
            size={28}
            color={colors.onPrimaryLight}
          />
        </View>
        <View style={styles.copy}>
          <Text style={[typography.headlineMd, styles.headline]}>
            Discard your changes?
          </Text>
          <Text style={[typography.bodyMd, styles.supporting]}>
            You have unsaved edits to your profile. If you leave now, they
            won&apos;t be saved.
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        <SoftButton
          label="Keep Editing"
          variant="primary"
          onPress={onKeepEditing}
        />
        <SoftButton
          label="Discard Changes"
          variant="secondary"
          onPress={onDiscard}
        />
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
  actions: {
    gap: 10,
  },
});
