import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback, useMemo, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { CoinBalancePill } from '../components/CoinBalancePill';
import { CreatorCard } from '../components/CreatorCard';
import { FilterChip } from '../components/FilterChip';
import { IconCircleButton } from '../components/IconCircleButton';
import { ScreenSafeArea } from '../components/ScreenSafeArea';
import { SoftButton } from '../components/SoftButton';
import { DiscoverSkeleton } from '../components/system/ScreenSkeletons';
import { VibeloLogo } from '../components/VibeloLogo';
import { useCallsNotifications } from '../context/CallsNotificationsContext';
import { useProfileContext } from '../context/ProfileContext';
import { useProfileSettings } from '../context/ProfileSettingsContext';
import { useWallet } from '../context/WalletContext';
import { usePublishedPlan } from '../hooks/usePricingCatalog';
import type { RootStackParamList } from '../navigation/types';
import {
  accountService,
  type DiscoveryCreator,
} from '../services/account.service';
import { colors, space, typography } from '../theme/tokens';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type Filter = 'all' | 'online' | 'new' | 'languages';
const NEW_CREATOR_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

export function DiscoverScreen() {
  const navigation = useNavigation<Nav>();
  const { data: plan } = usePublishedPlan();
  const { balance } = useWallet();
  const { unreadCount } = useCallsNotifications();
  const { blockedAccounts } = useProfileSettings();
  const { account } = useProfileContext();
  const [creators, setCreators] = useState<DiscoveryCreator[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [revision, setRevision] = useState(0);
  const [filter, setFilter] = useState<Filter>('all');
  const [language, setLanguage] = useState<string>();

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setLoading(true);
      setFailed(false);
      accountService.discoveryCreators().then(
        result => {
          if (!active) return;
          setCreators(result.creators);
          setLoading(false);
        },
        () => {
          if (!active) return;
          setFailed(true);
          setLoading(false);
        },
      );
      return () => {
        active = false;
      };
    }, [revision]),
  );

  const visibleCreators = useMemo(
    () =>
      creators.filter(
        creator => !blockedAccounts.some(item => item.creatorId === creator.id),
      ),
    [creators, blockedAccounts],
  );
  const languages = [
    ...new Set(visibleCreators.flatMap(creator => creator.languages)),
  ].sort((a, b) => a.localeCompare(b));
  const activeLanguage =
    language && languages.includes(language) ? language : undefined;
  const cutoff = Date.now() - NEW_CREATOR_WINDOW_MS;
  const filteredCreators = visibleCreators.filter(creator => {
    if (filter === 'online') return creator.isOnline;
    if (filter === 'new') return Date.parse(creator.creatorSince) >= cutoff;
    if (filter === 'languages' && activeLanguage)
      return creator.languages.includes(activeLanguage);
    return true;
  });
  const onlineCreators = filteredCreators.filter(creator => creator.isOnline);
  const preferred = new Set(
    account?.languages.map(value => value.toLowerCase()),
  );
  const affinity = (creator: DiscoveryCreator) =>
    creator.languages.filter(value => preferred.has(value.toLowerCase()))
      .length;
  const recommended = [...filteredCreators].sort(
    (first, second) =>
      affinity(second) - affinity(first) ||
      Date.parse(second.creatorSince) - Date.parse(first.creatorSince),
  );

  const sections =
    filter === 'all'
      ? [
          {
            title: 'Available now',
            creators: onlineCreators.slice(0, 4),
            online: true,
          },
          {
            title: 'Recommended for you',
            creators: recommended,
            online: false,
          },
        ]
      : [
          {
            title:
              filter === 'online'
                ? 'Available now'
                : filter === 'new'
                ? 'New creators'
                : 'Creators',
            creators: filteredCreators,
            online: filter === 'online',
          },
        ];

  function renderRows(entries: DiscoveryCreator[]) {
    const rows: DiscoveryCreator[][] = [];
    for (let index = 0; index < entries.length; index += 2)
      rows.push(entries.slice(index, index + 2));
    return rows.map(row => (
      <View key={row[0].id} style={styles.gridRow}>
        {row.map(creator => (
          <CreatorCard
            key={creator.id}
            creator={creator}
            chatCoins={plan?.chatCoinsPerMessage}
            onPress={() =>
              navigation.navigate('CreatorProfile', {
                creatorId: creator.id,
                discoveryCreator: creator,
              })
            }
            onChat={() =>
              navigation.navigate('ChatThread', {
                peerId: creator.id,
                peerName: creator.displayName ?? 'Creator',
                peerAvatarUri: creator.avatarUrl ?? undefined,
                peerVerified: creator.isVerified,
                peerStatus: creator.isOnline ? 'online' : 'offline',
                peerIsCreator: true,
              })
            }
          />
        ))}
        {row.length === 1 && <View style={styles.gridSpacer} />}
      </View>
    ));
  }

  return (
    <ScreenSafeArea style={styles.screen}>
      <View style={styles.header}>
        <VibeloLogo variant="compact" />
        <View style={styles.headerActions}>
          <CoinBalancePill
            balance={balance}
            onPress={() => navigation.navigate('MyWallet')}
          />
          <IconCircleButton
            icon="bell"
            accessibilityLabel="Notifications"
            showDot={unreadCount > 0}
            onPress={() => navigation.navigate('NotificationCentre')}
          />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={loading && creators.length > 0}
            onRefresh={() => setRevision(value => value + 1)}
          />
        }
      >
        <View style={styles.section}>
          <Text style={[typography.displayLg, styles.headline]}>
            Find your vibe.
          </Text>
          <Text style={[typography.bodyMd, styles.supporting]}>
            Good conversations start here.
          </Text>
          <View style={styles.chipsRow}>
            <FilterChip
              label="For You"
              active={filter === 'all'}
              onPress={() => setFilter('all')}
            />
            <FilterChip
              label="Online"
              showDot
              active={filter === 'online'}
              onPress={() => setFilter('online')}
            />
            <FilterChip
              label="New"
              active={filter === 'new'}
              onPress={() => setFilter('new')}
            />
            {languages.length > 0 && (
              <FilterChip
                label={
                  filter === 'languages'
                    ? activeLanguage ?? 'Languages'
                    : 'Languages'
                }
                trailingChevron
                active={filter === 'languages'}
                onPress={() =>
                  setFilter(filter === 'languages' ? 'all' : 'languages')
                }
              />
            )}
          </View>
          {filter === 'languages' && languages.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipsRow}
            >
              <FilterChip
                label="All languages"
                active={!activeLanguage}
                onPress={() => setLanguage(undefined)}
              />
              {languages.map(option => (
                <FilterChip
                  key={option}
                  label={option}
                  active={activeLanguage === option}
                  onPress={() => setLanguage(option)}
                />
              ))}
            </ScrollView>
          )}
        </View>

        <View style={styles.section}>
          {loading && creators.length === 0 && <DiscoverSkeleton contentOnly />}
          {failed && (
            <View style={styles.section}>
              <Text style={styles.supporting}>Couldn’t load creators.</Text>
              <SoftButton
                label="Retry"
                onPress={() => setRevision(value => value + 1)}
              />
            </View>
          )}
          {!loading && !failed && filteredCreators.length === 0 && (
            <Text style={styles.supporting}>
              {filter === 'all'
                ? 'No creators to show yet.'
                : 'No creators match this filter.'}
            </Text>
          )}
          {filteredCreators.length > 0 &&
            sections.map(section => (
              <View key={section.title} style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={[typography.titleLg, styles.headline]}>
                    {section.title}
                  </Text>
                  {section.online && (
                    <Text style={[typography.labelSm, styles.supporting]}>
                      {onlineCreators.length} online
                    </Text>
                  )}
                  {section.online &&
                    filter === 'all' &&
                    onlineCreators.length > 0 && (
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => setFilter('online')}
                      >
                        <Text style={[typography.labelMd, styles.supporting]}>
                          See all
                        </Text>
                      </Pressable>
                    )}
                </View>
                {section.creators.length ? (
                  renderRows(section.creators)
                ) : (
                  <Text style={styles.supporting}>
                    {section.online
                      ? 'No creators online right now.'
                      : 'No more creators to show.'}
                  </Text>
                )}
              </View>
            ))}
        </View>
      </ScrollView>
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.surface },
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
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  content: {
    paddingHorizontal: space.pageMargin,
    paddingTop: 20,
    paddingBottom: space.xl,
    gap: space.section,
  },
  headline: { color: colors.onSurface },
  supporting: { color: colors.onSurfaceVariant },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: space.sm,
  },
  section: { gap: space.md },
  sectionHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: space.sm,
  },
  gridRow: { flexDirection: 'row', gap: space.md },
  gridSpacer: { flex: 1 },
});
