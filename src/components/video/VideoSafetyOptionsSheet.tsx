import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { BottomSheetModal } from '../BottomSheetModal';
import { IconCircleButton } from '../IconCircleButton';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = {
  visible: boolean;
  creatorName?: string;
  creatorAvatarUri?: string;
  callSubtitle?: string;
  onReportBehaviour: () => void;
  onReportHarassment: () => void;
  onBlockCreator: () => void;
  onEndCall: () => void;
  onClose: () => void;
};

/** Compact safety and reporting sheet accessible during active voice or video calls. */
export function VideoSafetyOptionsSheet({
  visible,
  creatorName,
  creatorAvatarUri,
  callSubtitle,
  onReportBehaviour,
  onReportHarassment,
  onBlockCreator,
  onEndCall,
  onClose,
}: Props) {
  return (
    <BottomSheetModal visible={visible} onClose={onClose}>
      <View style={styles.header}>
        <View style={styles.headerCopy}>
          <Text style={[typography.titleLg, styles.title]}>Safety options</Text>
          <Text style={[typography.bodySm, styles.subtitle]}>
            {creatorName
              ? `${creatorName}${callSubtitle ? ` · ${callSubtitle}` : ''}`
              : 'Your safety comes first. Choose an action below.'}
          </Text>
        </View>
        <IconCircleButton
          icon="x"
          accessibilityLabel="Close safety options"
          onPress={onClose}
        />
      </View>

      {creatorName ? (
        <View style={styles.callStrip}>
          <View style={styles.callStripLeft}>
            {creatorAvatarUri ? (
              <Image
                source={{ uri: creatorAvatarUri }}
                style={styles.stripAvatar}
                resizeMode="cover"
              />
            ) : null}
            <View>
              <Text style={[typography.labelMd, styles.stripName]}>
                {creatorName}
              </Text>
              <Text style={[typography.bodySm, styles.stripSub]}>
                {callSubtitle ?? 'Active call'}
              </Text>
            </View>
          </View>
          <View style={styles.livePill}>
            <Text style={[typography.labelSm, styles.liveText]}>Live</Text>
          </View>
        </View>
      ) : null}

      <View style={styles.group}>
        <SafetyRow
          icon="flag"
          label="Report inappropriate behaviour"
          onPress={onReportBehaviour}
        />
        <View style={styles.divider} />
        <SafetyRow
          icon="report"
          label="Report harassment"
          onPress={onReportHarassment}
        />
      </View>

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="End Call"
          onPress={onEndCall}
          style={({ pressed }) => [
            styles.endSecondaryBtn,
            pressed && styles.pressed,
          ]}>
          <MaterialIcons
            name="call-end"
            size={20}
            color={colors.onSurfaceSecondary}
          />
          <Text style={[typography.labelLg, styles.endSecondaryText]}>
            End Call
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="End Call and Block Creator"
          onPress={onBlockCreator}
          style={({ pressed }) => [
            styles.endBlockBtn,
            pressed && styles.pressed,
          ]}>
          <MaterialIcons name="block" size={20} color={colors.onError} />
          <Text style={[typography.labelLg, styles.endBlockText]}>
            End Call &amp; Block Creator
          </Text>
        </Pressable>
      </View>
    </BottomSheetModal>
  );
}

function SafetyRow({
  icon,
  label,
  onPress,
}: {
  icon: string;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
      <MaterialIcons name={icon} size={20} color={colors.onSurfaceVariant} />
      <Text style={[typography.labelMd, styles.rowLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  headerCopy: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: colors.onSurface,
  },
  subtitle: {
    color: colors.onSurfaceVariant,
  },
  callStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceSecondary,
    borderRadius: radii.lg,
    paddingHorizontal: space.md,
    paddingVertical: 10,
  },
  callStripLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  stripAvatar: {
    width: 36,
    height: 36,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  stripName: {
    color: colors.onSurface,
  },
  stripSub: {
    color: colors.onSurfaceVariant,
  },
  livePill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: radii.pill,
    backgroundColor: colors.success,
  },
  liveText: {
    color: colors.onSuccess,
  },
  group: {
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    backgroundColor: colors.surfaceCard,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingHorizontal: space.md,
    paddingVertical: 14,
  },
  rowPressed: {
    backgroundColor: colors.surfaceSecondary,
  },
  rowLabel: {
    color: colors.onSurface,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  actions: {
    gap: space.sm,
    paddingTop: space.xs,
  },
  endSecondaryBtn: {
    minHeight: 52,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSecondary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  endSecondaryText: {
    color: colors.onSurfaceSecondary,
  },
  endBlockBtn: {
    minHeight: 52,
    borderRadius: radii.pill,
    backgroundColor: colors.error,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  endBlockText: {
    color: colors.onError,
  },
  pressed: {
    opacity: 0.88,
  },
});
