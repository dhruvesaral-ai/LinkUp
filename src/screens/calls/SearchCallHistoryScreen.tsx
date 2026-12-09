import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useMemo, useRef, useState } from 'react';
import {
  Image,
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
import { VerifiedBadge } from '../../components/VerifiedBadge';
import { useCallsNotifications } from '../../context/CallsNotificationsContext';
import { MOCK_CREATORS } from '../../data/mockCreators';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'SearchCallHistory'>;

/** Search across creator profiles and previous call history with recent search chips and empty state. */
export function SearchCallHistoryScreen({ navigation }: Props) {
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const { callHistory, recentCallSearches, addCallSearchTerm } =
    useCallsNotifications();
  const [query, setQuery] = useState('');

  const term = query.trim().toLowerCase();

  const matchingCreators = useMemo(() => {
    if (!term) return MOCK_CREATORS.slice(0, 2);
    return MOCK_CREATORS.filter(item => {
      const hay = `${item.fullName} ${item.languages.join(' ')} voice video`.toLowerCase();
      return hay.includes(term);
    });
  }, [term]);

  const matchingCalls = useMemo(() => {
    if (!term) return callHistory;
    return callHistory.filter(item => {
      const hay = `${item.creator.fullName} ${item.media} ${item.status}`.toLowerCase();
      return hay.includes(term);
    });
  }, [callHistory, term]);

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}>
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
            placeholder="Search calls or creators..."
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
              style={styles.clearBtn}>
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
        showsVerticalScrollIndicator={false}>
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
                ]}>
                <Text style={[typography.labelSm, styles.recentChipText]}>
                  {chip}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {matchingCreators.length === 0 && matchingCalls.length === 0 ? (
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
              Try searching by another creator name or call type.
            </Text>
          </View>
        ) : (
          <>
            {matchingCreators.length > 0 ? (
              <View style={styles.section}>
                <Text style={[typography.labelMd, styles.sectionTitle]}>
                  Matching creators
                </Text>
                <View style={styles.cardsCol}>
                  {matchingCreators.map(creator => (
                    <Pressable
                      key={creator.id}
                      accessibilityRole="button"
                      onPress={() => {
                        addCallSearchTerm(creator.firstName);
                        navigation.navigate('CreatorProfile', {
                          creatorId: creator.id,
                          creator,
                        });
                      }}
                      style={({ pressed }) => [
                        styles.rowCard,
                        pressed && styles.rowCardPressed,
                      ]}>
                      <View style={styles.rowLeft}>
                        <View style={styles.avatarWrap}>
                          <Image
                            source={{ uri: creator.photos[0] }}
                            style={styles.profileAvatar}
                            resizeMode="cover"
                          />
                          {creator.status === 'online' ? (
                            <View style={styles.onlineDot} />
                          ) : null}
                        </View>
                        <View style={styles.rowCopy}>
                          <View style={styles.nameRow}>
                            <Text
                              numberOfLines={1}
                              style={[typography.labelLg, styles.rowTitle]}>
                              {creator.fullName}
                            </Text>
                            {creator.isVerified ? (
                              <VerifiedBadge size={16} />
                            ) : null}
                          </View>
                          <Text style={[typography.bodySm, styles.rowSub]}>
                            {creator.rates.voiceCoinsPerMin} coins/min · Voice ·{' '}
                            {creator.rates.videoCoinsPerMin} Video
                          </Text>
                        </View>
                      </View>
                      <MaterialIcons
                        name="chevron-right"
                        size={20}
                        color={colors.onSurfaceVariant}
                      />
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null}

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
                      ]}>
                      <View style={styles.rowLeft}>
                        <View style={styles.callIconCircle}>
                          <MaterialIcons
                            name={
                              call.media === 'video' ? 'videocam' : 'call-made'
                            }
                            size={20}
                            color={colors.onPrimaryLight}
                          />
                        </View>
                        <View style={styles.rowCopy}>
                          <Text
                            numberOfLines={1}
                            style={[typography.labelMd, styles.rowTitle]}>
                            {call.media === 'video'
                              ? 'Video call'
                              : 'Voice call'}{' '}
                            with {call.creator.firstName}
                          </Text>
                          <Text style={[typography.bodySm, styles.rowSub]}>
                            {call.dateLabel} · {call.durationShort}
                          </Text>
                        </View>
                      </View>
                      <Text style={[typography.labelSm, styles.coinsLabel]}>
                        {call.coinsSpent} coins
                      </Text>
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
  avatarWrap: {
    position: 'relative',
  },
  profileAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.border,
  },
  onlineDot: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.success,
    borderWidth: 2,
    borderColor: colors.surfaceCard,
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
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rowTitle: {
    color: colors.onSurface,
    flexShrink: 1,
  },
  rowSub: {
    color: colors.onSurfaceVariant,
    fontVariant: ['tabular-nums'],
  },
  coinsLabel: {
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
