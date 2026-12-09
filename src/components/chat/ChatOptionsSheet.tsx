import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { BottomSheetModal } from '../BottomSheetModal';
import { SoftButton } from '../SoftButton';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = {
  visible: boolean;
  muted: boolean;
  onViewProfile: () => void;
  onToggleMute: () => void;
  onClearConversation: () => void;
  onBlockCreator: () => void;
  onReportCreator: () => void;
  onCancel: () => void;
};

export function ChatOptionsSheet({
  visible,
  muted,
  onViewProfile,
  onToggleMute,
  onClearConversation,
  onBlockCreator,
  onReportCreator,
  onCancel,
}: Props) {
  return (
    <BottomSheetModal visible={visible} onClose={onCancel}>
      <Text style={[typography.titleMd, styles.title]}>
        Conversation options
      </Text>

      <View style={styles.groupCard}>
        <OptionRow
          icon="person"
          label="View profile"
          onPress={onViewProfile}
        />
        <View style={styles.divider} />
        <OptionRow
          icon={muted ? 'notifications-active' : 'notifications-off'}
          label={muted ? 'Unmute notifications' : 'Mute notifications'}
          onPress={onToggleMute}
        />
        <View style={styles.divider} />
        <OptionRow
          icon="delete-sweep"
          label="Clear conversation"
          onPress={onClearConversation}
        />
      </View>

      <View style={styles.groupCard}>
        <OptionRow
          icon="block"
          label="Block creator"
          destructive
          onPress={onBlockCreator}
        />
        <View style={styles.divider} />
        <OptionRow
          icon="flag"
          label="Report creator"
          destructive
          onPress={onReportCreator}
        />
      </View>

      <SoftButton label="Cancel" variant="secondary" onPress={onCancel} />
    </BottomSheetModal>
  );
}

function OptionRow({
  icon,
  label,
  destructive,
  onPress,
}: {
  icon: string;
  label: string;
  destructive?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
      <MaterialIcons
        name={icon}
        size={20}
        color={destructive ? colors.error : colors.onSurfaceVariant}
      />
      <Text style={[typography.labelLg, styles.rowLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.onSurface,
  },
  groupCard: {
    borderRadius: radii.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  row: {
    minHeight: 52,
    paddingHorizontal: space.md,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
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
});
