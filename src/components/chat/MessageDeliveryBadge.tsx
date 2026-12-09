import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { colors, radii, typography } from '../../theme/tokens';

export type MessageDeliveryStatus =
  | 'sending'
  | 'sent'
  | 'delivered'
  | 'read'
  | 'failed';

type Props = {
  status: MessageDeliveryStatus;
  timeLabel?: string;
  onRetry?: () => void;
};

/** Inline chat bubble status footer covering sending, sent, delivered, read, and failed+retry. */
export function MessageDeliveryBadge({
  status,
  timeLabel = 'Now',
  onRetry,
}: Props) {
  if (status === 'sending') {
    return (
      <View style={styles.row}>
        <MaterialIcons
          name="schedule"
          size={14}
          color={colors.onSurfaceVariant}
        />
        <Text style={[typography.bodySm, styles.mutedText]}>Sending...</Text>
      </View>
    );
  }

  if (status === 'failed') {
    return (
      <View style={styles.row}>
        <Text style={[typography.bodySm, styles.mutedText]}>Not sent</Text>
        {onRetry ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Retry sending message"
            onPress={onRetry}
            style={styles.retryPill}>
            <MaterialIcons name="refresh" size={13} color={colors.onError} />
            <Text style={[typography.labelSm, styles.retryText]}>Retry</Text>
          </Pressable>
        ) : null}
      </View>
    );
  }

  const icon = status === 'sent' ? 'check' : 'done-all';
  const iconColor =
    status === 'read' ? colors.verified : colors.onSurfaceVariant;

  return (
    <View style={styles.row}>
      <Text style={[typography.bodySm, styles.mutedText]}>{timeLabel}</Text>
      <MaterialIcons name={icon} size={15} color={iconColor} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  mutedText: {
    color: colors.onSurfaceVariant,
  },
  retryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: radii.pill,
    backgroundColor: colors.error,
  },
  retryText: {
    color: colors.onError,
  },
});
