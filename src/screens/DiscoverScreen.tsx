import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import {
  Pressable,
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
import { EmptyStateView } from '../components/system/EmptyStateView';
import { VibeloLogo } from '../components/VibeloLogo';
import { useCallsNotifications } from '../context/CallsNotificationsContext';
import { useProfileSettings } from '../context/ProfileSettingsContext';
import { useWallet } from '../context/WalletContext';
import { MOCK_CREATORS, type DiscoverCreator } from '../data/mockCreators';
import type { RootStackParamList } from '../navigation/types';
import { colors, radii, space, typography } from '../theme/tokens';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type FilterKey = 'for_you' | 'online' | 'new' | 'popular' | 'languages';

const LANGUAGE_OPTIONS = ['All', 'Hindi', 'English', 'Tamil', 'Punjabi', 'Marathi'];

function CreatorGrid({
  creators,
  onPressCard,
  onPressAction,
}: {
  creators: DiscoverCreator[];
  onPressCard: (creator: DiscoverCreator) => void;
  onPressAction: (creator: DiscoverCreator) => void;
}) {
  const rows: DiscoverCreator[][] = [];
  for (let i = 0; i < creators.length; i += 2) {
    rows.push(creators.slice(i, i + 2));
  }

  return (
    <View style={styles.grid}>
      {rows.map((pair, rowIndex) => (
        <View key={pair[0]?.id ?? rowIndex} style={styles.gridRow}>
          {pair.map(creator => (
            <CreatorCard
              key={creator.id}
              creator={creator}
              onPressCard={onPressCard}
              onPressAction={onPressAction}
            />
          ))}
          {pair.length === 1 ? <View style={styles.gridSpacer} /> : null}
        </View>
      ))}
    </View>
  );
}

export function DiscoverScreen() {
  const navigation = useNavigation<Nav>();
  const { balance } = useWallet();
  const { unreadCount } = useCallsNotifications();
  const { blockedAccounts } = useProfileSettings();
  const [activeFilter, setActiveFilter] = useState<FilterKey>('for_you');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('All');
  const [showLanguageRow, setShowLanguageRow] = useState(false);

  const filteredCreators = useMemo(() => {
    return MOCK_CREATORS.filter(creator => {
      if (blockedAccounts.some(item => item.creatorId === creator.id)) {
        return false;
      }
      if (activeFilter === 'online' && creator.status !== 'online') return false;
      if (activeFilter === 'new' && !creator.isNew) return false;
      if (activeFilter === 'popular' && !creator.isPopular) return false;
      if (
        selectedLanguage !== 'All' &&
        !creator.languages.includes(selectedLanguage)
      ) {
        return false;
      }
      return true;
    });
  }, [activeFilter, blockedAccounts, selectedLanguage]);

  const availableNow = useMemo(
    () => filteredCreators.filter(creator => creator.section === 'available'),
    [filteredCreators],
  );

  const recommended = useMemo(
    () => filteredCreators.filter(creator => creator.section === 'recommended'),
    [filteredCreators],
  );

  const openCreatorProfile = (creator: DiscoverCreator) => {
    navigation.navigate('CreatorProfile', {
      creatorId: creator.id,
      creator,
    });
  };

  const handleQuickAction = (creator: DiscoverCreator) => {
    if (creator.quickAction === 'call') {
      openCreatorProfile(creator);
      return;
    }
    navigation.navigate('ChatThread', {
      chatId: `chat-${creator.id}`,
      peerId: creator.id,
      peerName: creator.fullName,
      peerAvatarUri: creator.photos[0],
      peerVerified: creator.isVerified,
      peerStatus: creator.status,
      creatorId: creator.id,
      peerIsCreator: true,
    });
  };

  const selectFilter = (key: FilterKey) => {
    if (key === 'languages') {
      setShowLanguageRow(prev => !prev);
      setActiveFilter('languages');
      return;
    }
    setShowLanguageRow(false);
    setSelectedLanguage('All');
    setActiveFilter(key);
  };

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
        showsVerticalScrollIndicator={false}>
        <View style={styles.heroSection}>
          <View style={styles.heroCopy}>
            <Text style={[typography.displayLg, styles.headline]}>
              Find your vibe.
            </Text>
            <Text style={[typography.bodyMd, styles.supporting]}>
              Good conversations start here.
            </Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}>
            <FilterChip
              label="For You"
              active={activeFilter === 'for_you'}
              onPress={() => selectFilter('for_you')}
            />
            <FilterChip
              label="Online"
              showDot
              active={activeFilter === 'online'}
              onPress={() => selectFilter('online')}
            />
            <FilterChip
              label="New"
              active={activeFilter === 'new'}
              onPress={() => selectFilter('new')}
            />
            <FilterChip
              label="Popular"
              active={activeFilter === 'popular'}
              onPress={() => selectFilter('popular')}
            />
            <FilterChip
              label={
                selectedLanguage === 'All' ? 'Languages' : selectedLanguage
              }
              trailingChevron
              active={activeFilter === 'languages'}
              onPress={() => selectFilter('languages')}
            />
          </ScrollView>

          {showLanguageRow ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipsRow}>
              {LANGUAGE_OPTIONS.map(language => (
                <FilterChip
                  key={language}
                  label={language}
                  active={selectedLanguage === language}
                  onPress={() => setSelectedLanguage(language)}
                />
              ))}
            </ScrollView>
          ) : null}
        </View>

        {availableNow.length > 0 ? (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleGroup}>
                <Text style={[typography.titleLg, styles.sectionTitle]}>
                  Available now
                </Text>
                <View style={styles.onlineCountPill}>
                  <Text style={[typography.labelSm, styles.onlineCountText]}>
                    18 online
                  </Text>
                </View>
              </View>
              <Pressable onPress={() => selectFilter('online')}>
                <Text style={[typography.labelMd, styles.seeAll]}>See all</Text>
              </Pressable>
            </View>
            <CreatorGrid
              creators={availableNow}
              onPressCard={openCreatorProfile}
              onPressAction={handleQuickAction}
            />
          </View>
        ) : null}

        {recommended.length > 0 ? (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[typography.titleLg, styles.sectionTitle]}>
                Recommended for you
              </Text>
              <Pressable onPress={() => selectFilter('for_you')}>
                <Text style={[typography.labelMd, styles.seeAll]}>See all</Text>
              </Pressable>
            </View>
            <CreatorGrid
              creators={recommended}
              onPressCard={openCreatorProfile}
              onPressAction={handleQuickAction}
            />
          </View>
        ) : null}

        {filteredCreators.length === 0 ? (
          <EmptyStateView
            variant="no_creators"
            onPrimaryAction={() => selectFilter('for_you')}
            onSecondaryAction={() => selectFilter('for_you')}
          />
        ) : null}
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
    justifyContent: 'space-between',
    gap: space.sm,
    paddingHorizontal: space.pageMargin,
    paddingVertical: 12,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  content: {
    paddingHorizontal: space.pageMargin,
    paddingTop: 20,
    paddingBottom: space.xl,
    gap: space.section,
  },
  heroSection: {
    gap: space.md,
  },
  heroCopy: {
    gap: space.xs,
  },
  headline: {
    color: colors.onSurface,
  },
  supporting: {
    color: colors.onSurfaceVariant,
  },
  chipsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingBottom: space.xs,
  },
  section: {
    gap: space.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  sectionTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  sectionTitle: {
    color: colors.onSurface,
  },
  onlineCountPill: {
    paddingHorizontal: space.sm,
    paddingVertical: 2,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
  },
  onlineCountText: {
    color: colors.onPrimaryLight,
    fontVariant: ['tabular-nums'],
  },
  seeAll: {
    color: colors.onSurfaceVariant,
  },
  grid: {
    gap: space.md,
  },
  gridRow: {
    flexDirection: 'row',
    gap: space.md,
    alignItems: 'stretch',
  },
  gridSpacer: {
    flex: 1,
  },
  emptyCard: {
    padding: space.lg,
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    gap: space.xs,
  },
});
