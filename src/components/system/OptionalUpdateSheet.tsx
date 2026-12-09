import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radii, space, typography } from '../../theme/tokens';
import { BottomSheetModal } from '../BottomSheetModal';
import { SoftButton } from '../SoftButton';
import { VibeloLogo } from '../VibeloLogo';

type Props = {
  visible: boolean;
  description?: string;
  onUpdateNow: () => void;
  onMaybeLater: () => void;
};

/** Compact optional app update prompt matching Soft Honey surface rules. */
export function OptionalUpdateSheet({
  visible,
  description = "We've improved voice call clarity and made chat loading faster. Update now for the smoothest experience.",
  onUpdateNow,
  onMaybeLater,
}: Props) {
  return (
    <BottomSheetModal visible={visible} onClose={onMaybeLater}>
      <View style={styles.hero}>
        <View style={styles.iconBox}>
          <VibeloLogo width={46} />
        </View>
        <Text style={[typography.titleLg, styles.title]}>
          A little better, every update.
        </Text>
        <Text style={[typography.bodyMd, styles.body]}>{description}</Text>
      </View>

      <View style={styles.actions}>
        <SoftButton
          label="Update Now"
          variant="primary"
          onPress={onUpdateNow}
        />
        <SoftButton
          label="Maybe Later"
          variant="text"
          onPress={onMaybeLater}
        />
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
  iconBox: {
    width: 64,
    height: 64,
    borderRadius: radii.lg,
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
  actions: {
    gap: space.xs,
    paddingTop: space.xs,
  },
});
