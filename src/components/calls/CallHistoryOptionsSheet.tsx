import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { BottomSheetModal } from '../BottomSheetModal';
import { VerifiedBadge } from '../VerifiedBadge';
import type { CallHistoryItem } from '../../context/CallsNotificationsContext';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = {
  visible: boolean;
  call: CallHistoryItem | null;
  onViewProfile: () => void;
  onSendMessage: () => void;
  onStartVoiceCall: () => void;
  onStartVideoCall: () => void;
  onViewCallDetails: () => void;
  onRemoveFromHistory: () => void;
  onReportIssue: () => void;
  onClose: () => void;
};

/** Compact options bottom sheet for a call history item. */
export function CallHistoryOptionsSheet({
  visible,
  call,
  onViewProfile,
  onSendMessage,
  onStartVoiceCall,
  onStartVideoCall,
  onViewCallDetails,
  onRemoveFromHistory,
  onReportIssue,
  onClose,
}: Props) {
  if (!call) return null;

  const actions = [
    ...(call.peerIsCreator
      ? [
          {
            icon: 'person-outline',
            label: 'View creator profile',
            onPress: onViewProfile,
          },
        ]
      : []),
    {
      icon: 'chat-bubble-outline',
      label: 'Send message',
      onPress: onSendMessage,
    },
    ...(call.peerIsCreator
      ? [
          {
            icon: 'call',
            label: 'Start voice call',
            onPress: onStartVoiceCall,
          },
          {
            icon: 'videocam',
            label: 'Start video call',
            onPress: onStartVideoCall,
          },
        ]
      : []),
    {
      icon: 'info-outline',
      label: 'View call details',
      onPress: onViewCallDetails,
    },
    {
      icon: 'delete-outline',
      label: 'Remove from call history',
      onPress: onRemoveFromHistory,
    },
    { icon: 'flag', label: 'Report an issue', onPress: onReportIssue },
  ];

  return (
    <BottomSheetModal visible={visible} onClose={onClose}>
      <View style={styles.headerRow}>
        <View style={styles.peerRow}>
          <Image
            source={{ uri: call.creator.photos[0] }}
            style={styles.avatar}
            resizeMode="cover"
          />
          <View style={styles.peerCopy}>
            <View style={styles.nameRow}>
              <Text numberOfLines={1} style={[typography.labelLg, styles.name]}>
                {call.creator.fullName}
              </Text>
              {call.creator.isVerified ? <VerifiedBadge size={16} /> : null}
            </View>
            <Text style={[typography.bodySm, styles.subtext]}>
              {call.media === 'video' ? 'Video call' : 'Voice call'} ·{' '}
              {call.dateLabel}
            </Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          onPress={onClose}
          style={({ pressed }) => [
            styles.closeBtn,
            pressed && styles.closeBtnPressed,
          ]}
        >
          <MaterialIcons name="close" size={18} color={colors.onSurface} />
        </Pressable>
      </View>

      <View style={styles.listCard}>
        {actions.map((item, idx) => (
          <React.Fragment key={item.label}>
            {idx > 0 ? <View style={styles.divider} /> : null}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={item.label}
              onPress={item.onPress}
              style={({ pressed }) => [
                styles.optionRow,
                pressed && styles.optionRowPressed,
              ]}
            >
              <MaterialIcons
                name={item.icon}
                size={20}
                color={colors.onSurfaceVariant}
              />
              <Text style={[typography.labelMd, styles.optionLabel]}>
                {item.label}
              </Text>
            </Pressable>
          </React.Fragment>
        ))}
      </View>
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
  peerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    minWidth: 0,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
  },
  peerCopy: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  name: {
    color: colors.onSurface,
    flexShrink: 1,
  },
  subtext: {
    color: colors.onSurfaceVariant,
    fontVariant: ['tabular-nums'],
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnPressed: {
    backgroundColor: colors.surfaceSecondary,
  },
  listCard: {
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
  optionRow: {
    paddingHorizontal: space.md,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  optionRowPressed: {
    backgroundColor: colors.surfaceSecondary,
  },
  optionLabel: {
    color: colors.onSurface,
  },
});
