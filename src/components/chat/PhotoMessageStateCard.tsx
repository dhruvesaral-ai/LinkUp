import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { colors, radii, space, typography } from '../../theme/tokens';

export type PhotoUploadStatus =
  | 'uploading'
  | 'failed'
  | 'processing'
  | 'unavailable';

type Props = {
  status: PhotoUploadStatus;
  photoUri?: string;
  progressPercent?: number;
  onRetry?: () => void;
};

/** Reusable media state tile for photo uploading, upload failed, processing, and unavailable states. */
export function PhotoMessageStateCard({
  status,
  photoUri,
  progressPercent = 65,
  onRetry,
}: Props) {
  const caption =
    status === 'uploading'
      ? 'Uploading photo...'
      : status === 'failed'
      ? 'Upload failed'
      : status === 'processing'
      ? 'Optimizing for chat'
      : 'Expired or removed';

  return (
    <View style={styles.wrap}>
      <View
        style={[
          styles.mediaBox,
          status === 'failed' && styles.mediaBoxError,
        ]}>
        {(status === 'uploading' || status === 'failed') && photoUri ? (
          <Image
            source={{ uri: photoUri }}
            style={styles.dimmedPhoto}
            resizeMode="cover"
          />
        ) : null}

        {status === 'uploading' ? (
          <View style={styles.overlay}>
            <View style={styles.circleBadge}>
              <MaterialIcons
                name="upload"
                size={20}
                color={colors.onSurface}
              />
            </View>
            <View style={styles.percentPill}>
              <Text style={[typography.labelSm, styles.percentText]}>
                {progressPercent}%
              </Text>
            </View>
          </View>
        ) : status === 'failed' ? (
          <View style={styles.overlayDark}>
            <Pressable
              accessibilityRole="button"
              onPress={onRetry}
              style={styles.retryBtn}>
              <MaterialIcons name="refresh" size={16} color={colors.onError} />
              <Text style={[typography.labelSm, styles.retryText]}>Retry</Text>
            </Pressable>
          </View>
        ) : status === 'processing' ? (
          <View style={styles.centeredBox}>
            <MaterialIcons
              name="hourglass-top"
              size={26}
              color={colors.onSurfaceSecondary}
            />
            <Text style={[typography.labelSm, styles.centerLabel]}>
              Processing photo...
            </Text>
          </View>
        ) : (
          <View style={styles.centeredBox}>
            <MaterialIcons
              name="broken-image"
              size={26}
              color={colors.onSurfaceSecondary}
            />
            <Text style={[typography.labelSm, styles.centerLabel]}>
              Photo unavailable
            </Text>
          </View>
        )}
      </View>
      <Text style={[typography.bodySm, styles.caption]}>{caption}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 6,
  },
  mediaBox: {
    aspectRatio: 4 / 3,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceSecondary,
    overflow: 'hidden',
    position: 'relative',
  },
  mediaBoxError: {
    borderColor: colors.error,
  },
  dimmedPhoto: {
    width: '100%',
    height: '100%',
    opacity: 0.45,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(37, 37, 37, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  overlayDark: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(37, 37, 37, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleBadge: {
    width: 38,
    height: 38,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  percentPill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
  },
  percentText: {
    color: colors.onSurface,
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.error,
  },
  retryText: {
    color: colors.onError,
  },
  centeredBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.sm,
    gap: 8,
  },
  centerLabel: {
    color: colors.onSurfaceSecondary,
    textAlign: 'center',
  },
  caption: {
    color: colors.onSurfaceVariant,
  },
});
