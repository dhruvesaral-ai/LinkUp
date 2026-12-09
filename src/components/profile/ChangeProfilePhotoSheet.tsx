import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { BottomSheetModal } from '../BottomSheetModal';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = {
  visible: boolean;
  hasPhoto: boolean;
  onTakePhoto: () => void;
  onChooseGallery: () => void;
  onRemovePhoto: () => void;
  onCancel: () => void;
};

/** Compact bottom sheet for updating or removing the user's profile photograph. */
export function ChangeProfilePhotoSheet({
  visible,
  hasPhoto,
  onTakePhoto,
  onChooseGallery,
  onRemovePhoto,
  onCancel,
}: Props) {
  return (
    <BottomSheetModal visible={visible} onClose={onCancel}>
      <View style={styles.header}>
        <Text style={[typography.titleLg, styles.title]}>
          Update profile photo
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          onPress={onCancel}
          style={({ pressed }) => [
            styles.closeBtn,
            pressed && styles.closeBtnPressed,
          ]}>
          <MaterialIcons name="close" size={18} color={colors.onSurface} />
        </Pressable>
      </View>

      <View style={styles.group}>
        <Pressable
          accessibilityRole="button"
          onPress={onTakePhoto}
          style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
          <View style={styles.iconCircleHoney}>
            <MaterialIcons
              name="photo-camera"
              size={20}
              color={colors.onPrimaryLight}
            />
          </View>
          <Text style={[typography.labelMd, styles.rowLabel]}>Take a photo</Text>
        </Pressable>

        <View style={styles.divider} />

        <Pressable
          accessibilityRole="button"
          onPress={onChooseGallery}
          style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
          <View style={styles.iconCircleHoney}>
            <MaterialIcons
              name="photo-library"
              size={20}
              color={colors.onPrimaryLight}
            />
          </View>
          <Text style={[typography.labelMd, styles.rowLabel]}>
            Choose from gallery
          </Text>
        </Pressable>

        {hasPhoto ? (
          <>
            <View style={styles.divider} />
            <Pressable
              accessibilityRole="button"
              onPress={onRemovePhoto}
              style={({ pressed }) => [
                styles.row,
                pressed && styles.rowPressed,
              ]}>
              <View style={styles.iconCircleError}>
                <MaterialIcons
                  name="delete-outline"
                  size={20}
                  color={colors.onError}
                />
              </View>
              <Text style={[typography.labelMd, styles.removeLabel]}>
                Remove current photo
              </Text>
            </Pressable>
          </>
        ) : null}
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={onCancel}
        style={styles.cancelBtn}>
        <Text style={[typography.labelMd, styles.cancelText]}>Cancel</Text>
      </Pressable>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    color: colors.onSurface,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnPressed: {
    backgroundColor: colors.surfaceSecondary,
  },
  group: {
    borderRadius: radii.xl,
    backgroundColor: colors.surface,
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
    gap: 12,
  },
  rowPressed: {
    backgroundColor: colors.surfaceSecondary,
  },
  iconCircleHoney: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircleError: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: {
    color: colors.onSurface,
  },
  removeLabel: {
    color: colors.error,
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
