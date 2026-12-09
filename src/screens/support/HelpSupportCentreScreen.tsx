import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import {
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
import { FAQ_ITEMS, type HelpCategory } from '../../context/SupportSafetyContext';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'HelpSupportCentre'>;

const CATEGORY_CARDS: Array<{ label: HelpCategory; icon: string }> = [
  { label: 'Account & profile', icon: 'person-outline' },
  { label: 'Coins & payments', icon: 'monetization-on' },
  { label: 'Chat & messaging', icon: 'chat-bubble-outline' },
  { label: 'Voice & video calls', icon: 'call' },
  { label: 'Privacy & safety', icon: 'shield' },
  { label: 'Technical issues', icon: 'build' },
];

export function HelpSupportCentreScreen({ navigation }: Props) {
  const [query, setQuery] = useState('');

  const popularQuestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return FAQ_ITEMS.slice(0, 3);
    }
    return FAQ_ITEMS.filter(
      item =>
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q),
    );
  }, [query]);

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
            Help &amp; support
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="My tickets"
          onPress={() => navigation.navigate('MySupportTickets')}
          style={({ pressed }) => [
            styles.headerPill,
            pressed && styles.pressed,
          ]}>
          <Text style={[typography.labelSm, styles.headerPillText]}>
            My tickets
          </Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {/* Hero Banner */}
        <View style={styles.heroCard}>
          <View style={styles.heroIconWrap}>
            <MaterialIcons
              name="support-agent"
              size={30}
              color={colors.onPrimaryLight}
            />
          </View>
          <View style={styles.heroCopy}>
            <Text style={[typography.headlineMd, styles.heroTitle]}>
              How can we help you?
            </Text>
            <Text style={[typography.bodySm, styles.heroSubtitle]}>
              Find answers or reach our support team anytime.
            </Text>
          </View>
        </View>

        {/* Rounded Search Bar */}
        <View style={styles.searchWrap}>
          <MaterialIcons
            name="search"
            size={20}
            color={colors.onSurfaceVariant}
          />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search for help"
            placeholderTextColor={colors.onSurfaceVariant}
            style={[typography.bodyMd, styles.searchInput]}
            returnKeyType="search"
          />
          {query ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              onPress={() => setQuery('')}>
              <MaterialIcons
                name="close"
                size={18}
                color={colors.onSurfaceVariant}
              />
            </Pressable>
          ) : null}
        </View>

        {/* Popular Questions */}
        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={[typography.titleMd, styles.sectionTitle]}>
              {query.trim() ? 'Matching questions' : 'Popular questions'}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() =>
                navigation.navigate('Faq', {
                  initialQuery: query.trim() || undefined,
                })
              }>
              <Text style={[typography.labelSm, styles.seeAll]}>See all</Text>
            </Pressable>
          </View>

          <View style={styles.listCard}>
            {popularQuestions.length > 0 ? (
              popularQuestions.map((item, idx) => (
                <React.Fragment key={item.id}>
                  {idx > 0 ? <View style={styles.divider} /> : null}
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => {
                      if (item.articleId) {
                        navigation.navigate('HelpArticle', {
                          articleId: item.articleId,
                        });
                      } else {
                        navigation.navigate('Faq', {
                          initialCategory: item.category,
                        });
                      }
                    }}
                    style={({ pressed }) => [
                      styles.qRow,
                      pressed && styles.pressed,
                    ]}>
                    <Text style={[typography.labelMd, styles.qLabel]}>
                      {item.question}
                    </Text>
                    <MaterialIcons
                      name="chevron-right"
                      size={20}
                      color={colors.onSurfaceVariant}
                    />
                  </Pressable>
                </React.Fragment>
              ))
            ) : (
              <View style={styles.emptySearch}>
                <Text style={[typography.bodySm, styles.emptySearchText]}>
                  No matching help articles. Try contacting our support team.
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Browse by Category */}
        <View style={styles.section}>
          <Text style={[typography.titleMd, styles.sectionTitle]}>
            Browse by category
          </Text>
          <View style={styles.grid}>
            {CATEGORY_CARDS.map(cat => (
              <Pressable
                key={cat.label}
                accessibilityRole="button"
                accessibilityLabel={cat.label}
                onPress={() => {
                  if (cat.label === 'Privacy & safety') {
                    navigation.navigate('SafetyCentre');
                  } else {
                    navigation.navigate('Faq', { initialCategory: cat.label });
                  }
                }}
                style={({ pressed }) => [
                  styles.catCard,
                  pressed && styles.pressed,
                ]}>
                <View style={styles.catIcon}>
                  <MaterialIcons
                    name={cat.icon}
                    size={18}
                    color={colors.onPrimaryLight}
                  />
                </View>
                <Text style={[typography.labelMd, styles.catLabel]}>
                  {cat.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Shortcuts & Contact CTA */}
        <View style={styles.actionsSection}>
          <SoftButton
            label="Contact Support"
            variant="primary"
            onPress={() => navigation.navigate('ContactSupport')}
          />

          <View style={styles.twoCol}>
            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.navigate('MySupportTickets')}
              style={({ pressed }) => [
                styles.shortcutPill,
                pressed && styles.pressed,
              ]}>
              <Text style={[typography.labelSm, styles.shortcutText]}>
                My Support Tickets
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.navigate('CommunityGuidelines')}
              style={({ pressed }) => [
                styles.shortcutPill,
                pressed && styles.pressed,
              ]}>
              <Text style={[typography.labelSm, styles.shortcutText]}>
                Community Guidelines
              </Text>
            </Pressable>
          </View>

          <View style={styles.utilityCard}>
            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.navigate('PaymentSupport')}
              style={({ pressed }) => [
                styles.qRow,
                pressed && styles.pressed,
              ]}>
              <View style={styles.utilLeft}>
                <MaterialIcons
                  name="receipt-long"
                  size={18}
                  color={colors.onSurfaceVariant}
                />
                <Text style={[typography.labelMd, styles.qLabel]}>
                  Coin &amp; payment issues
                </Text>
              </View>
              <MaterialIcons
                name="chevron-right"
                size={20}
                color={colors.onSurfaceVariant}
              />
            </Pressable>
            <View style={styles.divider} />
            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.navigate('AppFeedback')}
              style={({ pressed }) => [
                styles.qRow,
                pressed && styles.pressed,
              ]}>
              <View style={styles.utilLeft}>
                <MaterialIcons
                  name="star-outline"
                  size={18}
                  color={colors.onSurfaceVariant}
                />
                <Text style={[typography.labelMd, styles.qLabel]}>
                  Share app feedback
                </Text>
              </View>
              <MaterialIcons
                name="chevron-right"
                size={20}
                color={colors.onSurfaceVariant}
              />
            </Pressable>
            <View style={styles.divider} />
            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.navigate('AccountRestricted')}
              style={({ pressed }) => [
                styles.qRow,
                pressed && styles.pressed,
              ]}>
              <View style={styles.utilLeft}>
                <MaterialIcons
                  name="pause-circle-outline"
                  size={18}
                  color={colors.onSurfaceVariant}
                />
                <Text style={[typography.labelMd, styles.qLabel]}>
                  Account restrictions &amp; appeals
                </Text>
              </View>
              <MaterialIcons
                name="chevron-right"
                size={20}
                color={colors.onSurfaceVariant}
              />
            </Pressable>
          </View>
        </View>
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
  headerPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  headerPillText: {
    color: colors.onSurface,
  },
  content: {
    paddingHorizontal: space.pageMargin,
    paddingTop: space.md,
    paddingBottom: space.xl,
    gap: space.lg,
  },
  heroCard: {
    borderRadius: radii.xl,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  heroIconWrap: {
    width: 60,
    height: 60,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCopy: {
    flex: 1,
    gap: 2,
  },
  heroTitle: {
    color: colors.onPrimaryLight,
  },
  heroSubtitle: {
    color: colors.onPrimaryLight,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: space.md,
    minHeight: 48,
  },
  searchInput: {
    flex: 1,
    color: colors.onSurface,
    paddingVertical: 8,
  },
  section: {
    gap: space.sm,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    color: colors.onSurface,
  },
  seeAll: {
    color: colors.onSurfaceVariant,
  },
  listCard: {
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  qRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    paddingHorizontal: space.md,
    paddingVertical: 14,
  },
  qLabel: {
    flex: 1,
    color: colors.onSurface,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  emptySearch: {
    padding: space.md,
  },
  emptySearchText: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  catCard: {
    width: '48.4%',
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 10,
  },
  catIcon: {
    width: 36,
    height: 36,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catLabel: {
    color: colors.onSurface,
  },
  actionsSection: {
    gap: space.sm,
  },
  twoCol: {
    flexDirection: 'row',
    gap: 10,
  },
  shortcutPill: {
    flex: 1,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 12,
    paddingHorizontal: 10,
    alignItems: 'center',
  },
  shortcutText: {
    color: colors.onSurface,
  },
  utilityCard: {
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    marginTop: 4,
  },
  utilLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  pressed: {
    opacity: 0.84,
  },
});
