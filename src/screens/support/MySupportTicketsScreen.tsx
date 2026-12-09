import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { FilterChip } from '../../components/FilterChip';
import { IconCircleButton } from '../../components/IconCircleButton';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { SoftButton } from '../../components/SoftButton';
import { EmptyStateView } from '../../components/system/EmptyStateView';
import {
  type TicketStatus,
  useSupportSafety,
} from '../../context/SupportSafetyContext';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'MySupportTickets'>;

type FilterTab = 'all' | TicketStatus;

const TABS: Array<{ key: FilterTab; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'open', label: 'Open' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'resolved', label: 'Resolved' },
];

export function MySupportTicketsScreen({ navigation }: Props) {
  const { tickets, markTicketRead } = useSupportSafety();
  const [filter, setFilter] = useState<FilterTab>('all');
  const [previewEmpty, setPreviewEmpty] = useState(false);

  const visibleTickets = useMemo(() => {
    if (previewEmpty) {
      return [];
    }
    if (filter === 'all') {
      return tickets;
    }
    return tickets.filter(t => t.status === filter);
  }, [tickets, filter, previewEmpty]);

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <IconCircleButton
            icon="arrow-left"
            accessibilityLabel="Back"
            onPress={() => navigation.goBack()}
          />
          <Text style={[typography.headlineMd, styles.headerTitle]}>
            Support tickets
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => setPreviewEmpty(prev => !prev)}
          style={styles.emptyToggle}>
          <Text style={[typography.labelSm, styles.emptyToggleText]}>
            {previewEmpty ? 'Show list' : 'Empty'}
          </Text>
        </Pressable>
      </View>

      {!previewEmpty ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipsScroll}
          contentContainerStyle={styles.chipsRow}>
          {TABS.map(tab => (
            <FilterChip
              key={tab.key}
              label={tab.label}
              active={filter === tab.key}
              onPress={() => setFilter(tab.key)}
            />
          ))}
        </ScrollView>
      ) : null}

      {visibleTickets.length === 0 && !previewEmpty && tickets.length > 0 ? (
        <EmptyStateView
          variant="search_tickets"
          onPrimaryAction={() => setFilter('all')}
        />
      ) : visibleTickets.length === 0 ? (
        <View style={styles.emptyCenter}>
          <View style={styles.emptyIllustration}>
            <MaterialIcons
              name="support-agent"
              size={44}
              color={colors.onPrimaryLight}
            />
          </View>
          <View style={styles.emptyCopy}>
            <Text style={[typography.headlineMd, styles.emptyTitle]}>
              Everything looks good.
            </Text>
            <Text style={[typography.bodyMd, styles.emptyBody]}>
              Your support requests will appear here whenever you need
              assistance.
            </Text>
          </View>
          <SoftButton
            label="Contact Support"
            variant="primary"
            onPress={() => navigation.navigate('ContactSupport')}
            style={styles.emptyBtn}
          />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}>
          {visibleTickets.map(ticket => (
            <Pressable
              key={ticket.id}
              accessibilityRole="button"
              onPress={() => {
                markTicketRead(ticket.id);
                navigation.navigate('SupportTicketDetails', {
                  ticketId: ticket.id,
                });
              }}
              style={({ pressed }) => [
                styles.ticketCard,
                pressed && styles.pressed,
              ]}>
              <View style={styles.cardTop}>
                <View style={styles.refRow}>
                  <Text style={[typography.labelSm, styles.refText]}>
                    {ticket.reference}
                  </Text>
                  {ticket.unreadResponse ? (
                    <View style={styles.unreadDot} />
                  ) : null}
                </View>
                <StatusBadge status={ticket.status} />
              </View>

              <View style={styles.cardBody}>
                <Text style={[typography.titleMd, styles.subject]}>
                  {ticket.subject}
                </Text>
                <Text style={[typography.bodySm, styles.category]}>
                  {ticket.category}
                </Text>
              </View>

              <View style={styles.cardBottom}>
                <Text style={[typography.labelSm, styles.dateText]}>
                  {ticket.createdAt}
                </Text>
                <Text style={[typography.labelSm, styles.dateText]}>
                  {ticket.updatedAt}
                </Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      )}
    </ScreenSafeArea>
  );
}

function StatusBadge({ status }: { status: TicketStatus }) {
  const label =
    status === 'in_progress'
      ? 'In Progress'
      : status === 'resolved'
      ? 'Resolved'
      : 'Open';
  const pillStyle =
    status === 'in_progress'
      ? styles.pillProgress
      : status === 'resolved'
      ? styles.pillResolved
      : styles.pillOpen;
  const textStyle =
    status === 'in_progress'
      ? styles.textProgress
      : status === 'resolved'
      ? styles.textResolved
      : styles.textOpen;

  return (
    <View style={[styles.statusPill, pillStyle]}>
      <Text style={[typography.labelSm, textStyle]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surface,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    paddingHorizontal: space.pageMargin,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerTitle: {
    color: colors.onSurface,
  },
  emptyToggle: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyToggleText: {
    color: colors.onSurface,
  },
  chipsScroll: {
    flexGrow: 0,
  },
  chipsRow: {
    paddingHorizontal: space.pageMargin,
    paddingVertical: 12,
    gap: 8,
  },
  content: {
    paddingHorizontal: space.pageMargin,
    paddingBottom: space.xl,
    gap: space.sm,
  },
  ticketCard: {
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.md,
    gap: 10,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  refRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  refText: {
    color: colors.onSurfaceVariant,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryDark,
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: radii.pill,
  },
  pillProgress: {
    backgroundColor: colors.primaryLight,
  },
  pillOpen: {
    backgroundColor: colors.surfaceSecondary,
  },
  pillResolved: {
    backgroundColor: colors.success,
  },
  textProgress: {
    color: colors.onPrimaryLight,
  },
  textOpen: {
    color: colors.onSurfaceSecondary,
  },
  textResolved: {
    color: colors.onSuccess,
  },
  cardBody: {
    gap: 2,
  },
  subject: {
    color: colors.onSurface,
  },
  category: {
    color: colors.onSurfaceVariant,
  },
  cardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  dateText: {
    color: colors.onSurfaceVariant,
  },
  emptyCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.pageMargin,
    gap: space.lg,
  },
  emptyIllustration: {
    width: 104,
    height: 104,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCopy: {
    alignItems: 'center',
    gap: 6,
    maxWidth: 280,
  },
  emptyTitle: {
    color: colors.onSurface,
    textAlign: 'center',
  },
  emptyBody: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  emptyBtn: {
    width: '100%',
    maxWidth: 260,
  },
  pressed: {
    opacity: 0.85,
  },
});
