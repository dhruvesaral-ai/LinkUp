import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { BottomSheetModal } from '../BottomSheetModal';
import { SoftButton } from '../SoftButton';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = {
  visible: boolean;
  photoCost: number;
  onTakePhoto: () => void;
  onChooseGallery: () => void;
  onCancel: () => void;
  onDismiss?: () => void;
};

export function PhotoAttachmentSheet({
  visible,
  photoCost,
  onTakePhoto,
  onChooseGallery,
  onCancel,
  onDismiss,
}: Props) {
  return (
    <BottomSheetModal visible={visible} onClose={onCancel} onDismiss={onDismiss}>
      <View style={styles.headerRow}>
        <Text style={[typography.titleMd, styles.title]}>Share a photo</Text>
        <View style={styles.costPill}>
          <Text style={[typography.labelSm, styles.costText]}>
            {photoCost} coins/photo
          </Text>
        </View>
      </View>

      <View style={styles.options}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Take a photo"
          onPress={onTakePhoto}
          style={({ pressed }) => [
            styles.optionCard,
            pressed && styles.optionCardPressed,
          ]}>
          <View style={styles.iconCircle}>
            <MaterialIcons
              name="photo-camera"
              size={24}
              color={colors.onPrimaryLight}
            />
          </View>
          <View style={styles.optionCopy}>
            <Text style={[typography.labelLg, styles.optionTitle]}>
              Take a photo
            </Text>
            <Text style={[typography.bodySm, styles.optionDesc]}>
              Open camera to capture a moment
            </Text>
          </View>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Choose from gallery"
          onPress={onChooseGallery}
          style={({ pressed }) => [
            styles.optionCard,
            pressed && styles.optionCardPressed,
          ]}>
          <View style={styles.iconCircle}>
            <MaterialIcons
              name="photo-library"
              size={24}
              color={colors.onPrimaryLight}
            />
          </View>
          <View style={styles.optionCopy}>
            <Text style={[typography.labelLg, styles.optionTitle]}>
              Choose from gallery
            </Text>
            <Text style={[typography.bodySm, styles.optionDesc]}>
              Select a photo from your device
            </Text>
          </View>
        </Pressable>
      </View>

      <SoftButton label="Cancel" variant="secondary" onPress={onCancel} />
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  title: {
    color: colors.onSurface,
  },
  costPill: {
    paddingHorizontal: 10,
    paddingVertical: space.xs,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
  },
  costText: {
    color: colors.onPrimaryLight,
    fontVariant: ['tabular-nums'],
  },
  options: {
    gap: 10,
  },
  optionCard: {
    minHeight: 64,
    paddingHorizontal: space.md,
    paddingVertical: 12,
    borderRadius: radii.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  optionCardPressed: {
    backgroundColor: colors.primaryLight,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionCopy: {
    flex: 1,
    gap: 2,
  },
  optionTitle: {
    color: colors.onSurface,
  },
  optionDesc: {
    color: colors.onSurfaceVariant,
  },
});
