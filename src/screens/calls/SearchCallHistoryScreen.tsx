import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { IconCircleButton } from '../../components/IconCircleButton';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { SoftButton } from '../../components/SoftButton';
import { useCallsNotifications } from '../../context/CallsNotificationsContext';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'SearchCallHistory'>;

/** Search previous calls by participant, type, direction, or outcome. */
export function SearchCallHistoryScreen({ navigation }: Props) {
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const {
    callHistory,
    callHistoryLoading,
    callHistoryError,
    refreshCallHistory,
    recentCallSearches,
    addCallSearchTerm,
  } = useCallsNotifications();
  useFocusEffect(
    useCallback(() => {
      void refreshCallHistory();
    }, [refreshCallHistory]),
  );
  const [query, setQuery] = useState('');

  const term = query.trim().toLowerCase();

  const matchingCalls = useMemo(() => {
    if (!term) return callHistory;
    return callHistory.filter(item => {
      const hay =
        `${item.creator.fullName} ${item.media} call ${item.direction} ${item.status}`.toLowerCase();
      return term.split(/\s+/).every(word => hay.includes(word));
    });
  }, [callHistory, term]);

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}
    >
      <View style={styles.header}>
        <IconCircleButton
          icon="arrow-left"
          accessibilityLabel="Back to Calls"
          onPress={() => navigation.goBack()}
        />

        <View style={styles.searchFieldWrap}>
          <MaterialIcons
            name="search"
            size={20}
            color={colors.onSurfaceVariant}
          />
          <TextInput
            ref={inputRef}
            autoFocus
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => addCallSearchTerm(query)}
            placeholder="Search call history..."
            placeholderTextColor={colors.onSurfaceVariant}
            returnKeyType="search"
            style={styles.searchInput}
          />
          {query.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              onPress={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              style={styles.clearBtn}
            >
              <MaterialIcons
                name="close"
                size={15}
                color={colors.onSurfaceSecondary}
              />
            </Pressable>
          ) : null}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {recentCallSearches.length > 0 && (
          <View style={styles.section}>
            <Text style={[typography.labelMd, styles.sectionTitle]}>
              Recent searches
            </Text>
            <View style={styles.chipsWrap}>
              {recentCallSearches.map(chip => (
                <Pressable
                  key={chip}
                  accessibilityRole="button"
                  onPress={() => setQuery(chip)}
                  style={({ pressed }) => [
                    styles.recentChip,
                    pressed && styles.recentChipPressed,
                  ]}
                >
                  <Text style={[typography.labelSm, styles.recentChipText]}>
                    {chip}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {callHistoryError && (
          <SoftButton
            label="Retry loading call history"
            onPress={() => void refreshCallHistory()}
          />
        )}
        {matchingCalls.length === 0 && callHistoryLoading ? (
          <ActivityIndicator accessibilityLabel="Loading call history" />
        ) : matchingCalls.length === 0 ? (
          !callHistoryError && (
            <View style={styles.emptyWrap}>
              <View style={styles.emptyIconCircle}>
                <MaterialIcons
                  name="search-off"
                  size={26}
                  color={colors.onSurfaceSecondary}
                />
              </View>
              <Text style={[typography.titleMd, styles.emptyTitle]}>
                No matching calls
              </Text>
              <Text style={[typography.bodySm, styles.emptyDesc]}>
                {term
                  ? 'Try another name, call type, or outcome.'
                  : 'Your calls will appear here.'}
              </Text>
            </View>
          )
        ) : (
          <>
            {matchingCalls.length > 0 ? (
              <View style={styles.section}>
                <Text style={[typography.labelMd, styles.sectionTitle]}>
                  Matching calls
                </Text>
                <View style={styles.cardsCol}>
                  {matchingCalls.map(call => (
                    <Pressable
                      key={call.id}
                      accessibilityRole="button"
                      onPress={() =>
                        navigation.navigate('CallDetails', { callId: call.id })
                      }
                      style={({ pressed }) => [
                        styles.rowCard,
                        pressed && styles.rowCardPressed,
                      ]}
                    >
                      <View style={styles.rowLeft}>
                        <View style={styles.callIconCircle}>
                          <MaterialIcons
                            name={
                              call.media === 'video'
                                ? 'videocam'
                                : call.direction === 'incoming'
                                ? 'call-received'
                                : 'call-made'
                            }
                            size={20}
                            color={colors.onPrimaryLight}
                          />
                        </View>
                        <View style={styles.rowCopy}>
                          <Text
                            numberOfLines={1}
                            style={[typography.labelMd, styles.rowTitle]}
                          >
                            {call.media === 'video'
                              ? 'Video call'
                              : 'Voice call'}{' '}
                            with {call.creator.fullName}
                          </Text>
                          <Text style={[typography.bodySm, styles.rowSub]}>
                            {call.dateLabel} · {call.status}
                            {call.durationShort
                              ? ` · ${call.durationShort}`
                              : ''}
                          </Text>
                        </View>
                      </View>
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null}
          </>
        )}
      </ScrollView>
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surface,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: space.pageMargin,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  searchFieldWrap: {
    flex: 1,
    minHeight: 44,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    color: colors.onSurface,
    paddingVertical: 8,
    ...typography.bodyMd,
  },
  clearBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: space.pageMargin,
    paddingTop: space.md,
    paddingBottom: space.xl,
    gap: 20,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    color: colors.onSurfaceVariant,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  recentChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  recentChipPressed: {
    backgroundColor: colors.surfaceSecondary,
  },
  recentChipText: {
    color: colors.onSurface,
  },
  cardsCol: {
    gap: 8,
  },
  rowCard: {
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  rowCardPressed: {
    backgroundColor: colors.surfaceSecondary,
  },
  rowLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minWidth: 0,
  },
  callIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowCopy: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  rowTitle: {
    color: colors.onSurface,
    flexShrink: 1,
  },
  rowSub: {
    color: colors.onSurfaceVariant,
    fontVariant: ['tabular-nums'],
  },
  emptyWrap: {
    paddingVertical: 48,
    alignItems: 'center',
    gap: 10,
  },
  emptyIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    color: colors.onSurface,
  },
  emptyDesc: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    maxWidth: 260,
  },
});
