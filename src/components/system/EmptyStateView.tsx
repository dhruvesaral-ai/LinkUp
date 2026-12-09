import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { colors, radii, space, typography } from '../../theme/tokens';
import { SoftButton } from '../SoftButton';

export type EmptyVariant =
  | 'no_creators'
  | 'search_creators'
  | 'search_chats'
  | 'search_calls'
  | 'search_transactions'
  | 'search_tickets';

const EMPTY_PRESETS: Record<
  EmptyVariant,
  {
    icon: string;
    title: string;
    body: string;
    primaryLabel: string;
    secondaryLabel?: string;
  }
> = {
  no_creators: {
    icon: 'people-outline',
    title: "Let's find someone for you.",
    body: 'No creators match your current preferences right now. Reset your filters or explore everyone on Vibelo.',
    primaryLabel: 'Reset Filters',
    secondaryLabel: 'Explore All Creators',
  },
  search_creators: {
    icon: 'person-search',
    title: 'No creators found',
    body: "We couldn't find any creators matching your search or selected language filters.",
    primaryLabel: 'Clear Search & Filters',
  },
  search_chats: {
    icon: 'chat-bubble-outline',
    title: 'No matching conversations',
    body: "You don't have any messages or chats matching that name or keyword.",
    primaryLabel: 'Clear Search',
  },
  search_calls: {
    icon: 'call-missed',
    title: 'No matching calls',
    body: 'There are no voice or video calls matching your current search or filter.',
    primaryLabel: 'Show All Calls',
  },
  search_transactions: {
    icon: 'receipt-long',
    title: 'No matching transactions',
    body: 'No coin recharges or conversation charges match this filter.',
    primaryLabel: 'Reset Filter',
  },
  search_tickets: {
    icon: 'confirmation-number',
    title: 'No matching tickets',
    body: "You don't have any support requests matching this status or search.",
    primaryLabel: 'View All Tickets',
  },
};

type Props = {
  variant: EmptyVariant;
  onPrimaryAction?: () => void;
  onSecondaryAction?: () => void;
};

/** Reusable context-aware empty state for Discover, search, and filter views. */
export function EmptyStateView({
  variant,
  onPrimaryAction,
  onSecondaryAction,
}: Props) {
  const preset = EMPTY_PRESETS[variant];

  return (
    <View style={styles.wrap}>
      <View style={styles.iconCircle}>
        <MaterialIcons name={preset.icon} size={36} color={colors.primaryDark} />
      </View>
      <View style={styles.copy}>
        <Text style={[typography.titleLg, styles.title]}>{preset.title}</Text>
        <Text style={[typography.bodyMd, styles.body]}>{preset.body}</Text>
      </View>

      <View style={styles.actions}>
        {onPrimaryAction ? (
          <SoftButton
            label={preset.primaryLabel}
            variant="primary"
            onPress={onPrimaryAction}
          />
        ) : null}
        {preset.secondaryLabel && onSecondaryAction ? (
          <SoftButton
            label={preset.secondaryLabel}
            variant="secondary"
            onPress={onSecondaryAction}
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
    paddingVertical: space.xl,
    gap: space.md,
  },
  iconCircle: {
    width: 84,
    height: 84,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    alignItems: 'center',
    gap: 6,
    maxWidth: 290,
  },
  title: {
    color: colors.onSurface,
    textAlign: 'center',
  },
  body: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  actions: {
    width: '100%',
    maxWidth: 260,
    gap: space.sm,
    marginTop: space.xs,
  },
});
