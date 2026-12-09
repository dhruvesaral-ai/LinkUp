import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BottomSheetModal } from '../BottomSheetModal';
import { SoftButton } from '../SoftButton';
import { colors, space, typography } from '../../theme/tokens';

type Props = {
  visible: boolean;
  creatorName: string;
  onConfirmUnblock: () => void;
  onCancel: () => void;
};

/** Confirmation sheet explaining unblock behavior before restoring creator reachability. */
export function UnblockConfirmationSheet({
  visible,
  creatorName,
  onConfirmUnblock,
  onCancel,
}: Props) {
  return (
    <BottomSheetModal visible={visible} onClose={onCancel}>
      <View style={styles.copy}>
        <Text style={[typography.headlineMd, styles.headline]}>
          Unblock {creatorName}?
        </Text>
        <Text style={[typography.bodyMd, styles.body]}>
          Unblocking allows future messages and calls, but it does not
          automatically restore previous conversations.
        </Text>
      </View>

      <View style={styles.actions}>
        <SoftButton
          label="Unblock"
          variant="primary"
          onPress={onConfirmUnblock}
        />
        <Pressable
          accessibilityRole="button"
          onPress={onCancel}
          style={styles.cancelBtn}>
          <Text style={[typography.labelMd, styles.cancelText]}>Cancel</Text>
        </Pressable>
      </View>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  copy: {
    gap: 6,
    paddingTop: space.xs,
  },
  headline: {
    color: colors.onSurface,
  },
  body: {
    color: colors.onSurfaceVariant,
  },
  actions: {
    gap: space.sm,
  },
  cancelBtn: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    color: colors.onSurfaceVariant,
  },
});
