import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { colors, radii, space, typography } from '../../theme/tokens';
import { SoftButton } from '../SoftButton';

type Props = {
  photoUri: string;
  revealed: boolean;
  onToggleReveal: () => void;
  onKeepHidden: () => void;
  onReportPhoto: () => void;
};

/** Blurred preview card for received photos that stay hidden until the user opts to view. */
export function SensitivePhotoWarning({
  photoUri,
  revealed,
  onToggleReveal,
  onKeepHidden,
  onReportPhoto,
}: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.stage}>
        <Image
          source={{ uri: photoUri }}
          style={styles.photo}
          resizeMode={revealed ? 'contain' : 'cover'}
          blurRadius={revealed ? 0 : 28}
        />

        {!revealed ? (
          <View style={styles.overlay}>
            <View style={styles.iconCircle}>
              <MaterialIcons
                name="visibility-off"
                size={28}
                color={colors.onPrimaryLight}
              />
            </View>
            <Text style={[typography.titleLg, styles.warningTitle]}>
              Potentially sensitive photo
            </Text>
            <Text style={[typography.bodySm, styles.warningBody]}>
              This photo is hidden by default until you choose to view it.
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.footer}>
        <SoftButton
          label={revealed ? 'Hide Photo' : 'View Photo'}
          variant="primary"
          onPress={onToggleReveal}
        />

        <View style={styles.secondaryRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Keep Hidden"
            onPress={onKeepHidden}
            style={({ pressed }) => [
              styles.keepHiddenBtn,
              pressed && styles.btnPressed,
            ]}>
            <Text style={[typography.labelMd, styles.keepHiddenText]}>
              Keep Hidden
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Report Photo"
            onPress={onReportPhoto}
            style={({ pressed }) => [
              styles.reportBtn,
              pressed && styles.btnPressed,
            ]}>
            <Text style={[typography.labelMd, styles.reportText]}>
              Report Photo
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    gap: space.md,
  },
  stage: {
    flex: 1,
    borderRadius: radii.xl,
    overflow: 'hidden',
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    position: 'relative',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(245, 240, 232, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.xl,
    gap: space.sm,
  },
  iconCircle: {
    width: 58,
    height: 58,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.xs,
  },
  warningTitle: {
    color: colors.onSurfaceSecondary,
    textAlign: 'center',
  },
  warningBody: {
    color: colors.onSurfaceSecondary,
    textAlign: 'center',
    maxWidth: 260,
  },
  footer: {
    gap: space.sm,
  },
  secondaryRow: {
    flexDirection: 'row',
    gap: space.sm,
  },
  keepHiddenBtn: {
    flex: 1,
    minHeight: 46,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.md,
  },
  keepHiddenText: {
    color: colors.onSurface,
  },
  reportBtn: {
    flex: 1,
    minHeight: 46,
    borderRadius: radii.pill,
    backgroundColor: colors.error,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.md,
  },
  reportText: {
    color: colors.onError,
  },
  btnPressed: {
    opacity: 0.86,
  },
});
