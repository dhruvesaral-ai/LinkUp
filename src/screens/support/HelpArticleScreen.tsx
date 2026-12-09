import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { IconCircleButton } from '../../components/IconCircleButton';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { SoftButton } from '../../components/SoftButton';
import {
  FAQ_ITEMS,
  HELP_ARTICLES,
  useSupportSafety,
} from '../../context/SupportSafetyContext';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'HelpArticle'>;

export function HelpArticleScreen({ navigation, route }: Props) {
  const { articleVotes, voteHelpArticle } = useSupportSafety();
  const articleId = route.params?.articleId ?? 'how-coins-work';
  const article = HELP_ARTICLES[articleId] ?? HELP_ARTICLES['how-coins-work'];
  const currentVote = articleVotes[article.id];

  const relatedFaqs = article.relatedFaqIds
    .map(id => FAQ_ITEMS.find(item => item.id === id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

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
        <Text style={[typography.headlineMd, styles.headerTitle]}>
          Help article
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.introSection}>
          <View style={styles.catBadge}>
            <Text style={[typography.labelSm, styles.catBadgeText]}>
              {article.category}
            </Text>
          </View>
          <Text style={[typography.headlineLg, styles.title]}>
            {article.title}
          </Text>
          <Text style={[typography.bodyMd, styles.intro]}>{article.intro}</Text>
        </View>

        <View style={styles.stepsCard}>
          {article.steps.map((step, index) => (
            <React.Fragment key={step.title}>
              {index > 0 ? <View style={styles.divider} /> : null}
              <View style={styles.stepRow}>
                <View style={styles.stepNum}>
                  <Text style={[typography.labelSm, styles.stepNumText]}>
                    {index + 1}
                  </Text>
                </View>
                <View style={styles.stepCopy}>
                  <Text style={[typography.labelMd, styles.stepTitle]}>
                    {step.title}
                  </Text>
                  <Text style={[typography.bodySm, styles.stepBody]}>
                    {step.body}
                  </Text>
                </View>
              </View>
            </React.Fragment>
          ))}
        </View>

        {/* Was this helpful? */}
        <View style={styles.helpfulBox}>
          <Text style={[typography.labelMd, styles.helpfulLabel]}>
            {currentVote ? 'Thanks for your feedback!' : 'Was this helpful?'}
          </Text>
          <View style={styles.voteRow}>
            {(['yes', 'no'] as const).map(vote => {
              const active = currentVote === vote;
              return (
                <Pressable
                  key={vote}
                  accessibilityRole="button"
                  onPress={() => voteHelpArticle(article.id, vote)}
                  style={[styles.voteBtn, active && styles.voteBtnActive]}>
                  <Text
                    style={[
                      typography.labelSm,
                      styles.voteText,
                      active && styles.voteTextActive,
                    ]}>
                    {vote === 'yes' ? 'Yes' : 'No'}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {relatedFaqs.length > 0 ? (
          <View style={styles.relatedSection}>
            <Text style={[typography.titleMd, styles.relatedHeading]}>
              Related articles
            </Text>
            <View style={styles.stepsCard}>
              {relatedFaqs.map((faq, idx) => (
                <React.Fragment key={faq.id}>
                  {idx > 0 ? <View style={styles.divider} /> : null}
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => {
                      if (faq.articleId && faq.articleId !== article.id) {
                        navigation.push('HelpArticle', {
                          articleId: faq.articleId,
                        });
                      } else {
                        navigation.navigate('Faq', {
                          initialCategory: faq.category,
                        });
                      }
                    }}
                    style={({ pressed }) => [
                      styles.relatedRow,
                      pressed && styles.pressed,
                    ]}>
                    <Text style={[typography.labelMd, styles.relatedLabel]}>
                      {faq.question}
                    </Text>
                    <MaterialIcons
                      name="chevron-right"
                      size={20}
                      color={colors.onSurfaceVariant}
                    />
                  </Pressable>
                </React.Fragment>
              ))}
            </View>
          </View>
        ) : null}

        <SoftButton
          label="Contact Support"
          variant="primary"
          onPress={() =>
            navigation.navigate('ContactSupport', {
              initialCategory: article.category,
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
  content: {
    paddingHorizontal: space.pageMargin,
    paddingTop: space.md,
    paddingBottom: space.xl,
    gap: space.lg,
  },
  introSection: {
    gap: space.xs,
  },
  catBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
  },
  catBadgeText: {
    color: colors.onPrimaryLight,
  },
  title: {
    color: colors.onSurface,
    marginTop: 4,
  },
  intro: {
    color: colors.onSurfaceVariant,
  },
  stepsCard: {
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
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.sm,
    padding: space.md,
  },
  stepNum: {
    width: 28,
    height: 28,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumText: {
    color: colors.onPrimary,
  },
  stepCopy: {
    flex: 1,
    gap: 2,
  },
  stepTitle: {
    color: colors.onSurface,
  },
  stepBody: {
    color: colors.onSurfaceVariant,
  },
  helpfulBox: {
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceSecondary,
    padding: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  helpfulLabel: {
    flex: 1,
    color: colors.onSurfaceSecondary,
  },
  voteRow: {
    flexDirection: 'row',
    gap: 8,
  },
  voteBtn: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  voteBtnActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  voteText: {
    color: colors.onSurface,
  },
  voteTextActive: {
    color: colors.onPrimary,
  },
  relatedSection: {
    gap: space.sm,
  },
  relatedHeading: {
    color: colors.onSurface,
  },
  relatedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    paddingHorizontal: space.md,
    paddingVertical: 14,
  },
  relatedLabel: {
    flex: 1,
    color: colors.onSurface,
  },
  pressed: {
    opacity: 0.85,
  },
});
