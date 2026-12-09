import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { FilterChip } from '../../components/FilterChip';
import { IconCircleButton } from '../../components/IconCircleButton';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { SoftButton } from '../../components/SoftButton';
import { FAQ_ITEMS, HELP_CATEGORIES } from '../../context/SupportSafetyContext';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'Faq'>;

const FILTER_TABS = ['All', ...HELP_CATEGORIES] as const;

export function FaqScreen({ navigation, route }: Props) {
  const initialCategory = route.params?.initialCategory ?? 'All';
  const initialQuery = route.params?.initialQuery?.toLowerCase() ?? '';
  const [selectedCategory, setSelectedCategory] =
    useState<string>(initialCategory);

  const filteredItems = useMemo(() => {
    return FAQ_ITEMS.filter(item => {
      const catMatch =
        selectedCategory === 'All' || item.category === selectedCategory;
      const queryMatch =
        !initialQuery ||
        item.question.toLowerCase().includes(initialQuery) ||
        item.answer.toLowerCase().includes(initialQuery);
      return catMatch && queryMatch;
    });
  }, [selectedCategory, initialQuery]);

  const [expandedId, setExpandedId] = useState<string | null>(
    filteredItems[0]?.id ?? FAQ_ITEMS[0].id,
  );

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}>
      <View style={styles.header}>
        <IconCircleButton
          icon="arrow-left"
          accessibilityLabel="Back to Help Centre"
          onPress={() => navigation.goBack()}
        />
        <Text style={[typography.headlineMd, styles.headerTitle]}>FAQs</Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipsScroll}
        contentContainerStyle={styles.chipsRow}>
        {FILTER_TABS.map(tab => (
          <FilterChip
            key={tab}
            label={tab}
            active={selectedCategory === tab}
            onPress={() => setSelectedCategory(tab)}
          />
        ))}
      </ScrollView>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.accordionCard}>
          {filteredItems.map((item, idx) => {
            const expanded = expandedId === item.id;
            return (
              <React.Fragment key={item.id}>
                {idx > 0 ? <View style={styles.divider} /> : null}
                <View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ expanded }}
                    onPress={() =>
                      setExpandedId(prev =>
                        prev === item.id ? null : item.id,
                      )
                    }
                    style={({ pressed }) => [
                      styles.faqRow,
                      pressed && styles.pressed,
                    ]}>
                    <Text style={[typography.labelMd, styles.question]}>
                      {item.question}
                    </Text>
                    <MaterialIcons
                      name={expanded ? 'expand-less' : 'expand-more'}
                      size={22}
                      color={colors.onSurfaceVariant}
                    />
                  </Pressable>
                  {expanded ? (
                    <View style={styles.answerWrap}>
                      <Text style={[typography.bodySm, styles.answer]}>
                        {item.answer}
                      </Text>
                      {item.articleId ? (
                        <Pressable
                          accessibilityRole="button"
                          onPress={() =>
                            navigation.navigate('HelpArticle', {
                              articleId: item.articleId,
                            })
                          }
                          style={styles.guideLink}>
                          <Text style={[typography.labelSm, styles.guideText]}>
                            Read step-by-step guide
                          </Text>
                          <MaterialIcons
                            name="chevron-right"
                            size={16}
                            color={colors.onSurface}
                          />
                        </Pressable>
                      ) : null}
                    </View>
                  ) : null}
                </View>
              </React.Fragment>
            );
          })}
        </View>

        <SoftButton
          label="Still need help? Contact Support"
          variant="secondary"
          onPress={() =>
            navigation.navigate('ContactSupport', {
              initialCategory:
                selectedCategory !== 'All' ? selectedCategory : undefined,
            })
          }
        />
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
    gap: 12,
    paddingHorizontal: space.pageMargin,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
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
    paddingTop: space.xs,
    paddingBottom: space.xl,
    gap: space.lg,
  },
  accordionCard: {
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  faqRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    paddingHorizontal: space.md,
    paddingVertical: 16,
  },
  question: {
    flex: 1,
    color: colors.onSurface,
  },
  answerWrap: {
    paddingHorizontal: space.md,
    paddingBottom: space.md,
    gap: 10,
  },
  answer: {
    color: colors.onSurfaceVariant,
  },
  guideLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    paddingVertical: 4,
  },
  guideText: {
    color: colors.onSurface,
    textDecorationLine: 'underline',
  },
  pressed: {
    opacity: 0.85,
  },
});
