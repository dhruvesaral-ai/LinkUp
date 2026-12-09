import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { FilterChip } from '../../components/FilterChip';
import { IconCircleButton } from '../../components/IconCircleButton';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { SoftButton } from '../../components/SoftButton';
import { useSupportSafety } from '../../context/SupportSafetyContext';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'AppFeedback'>;

const FEEDBACK_CATEGORIES = [
  'App experience',
  'Creator recommendations',
  'Chat experience',
  'Call quality',
  'Coins and pricing',
  'Feature suggestions',
];

export function AppFeedbackScreen({ navigation }: Props) {
  const { submitAppFeedback } = useSupportSafety();
  const [rating, setRating] = useState(4);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([
    'App experience',
  ]);
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const toggleCategory = (cat: string) => {
    setSelectedCategories(prev =>
      prev.includes(cat) ? prev.filter(item => item !== cat) : [...prev, cat],
    );
  };

  const handleSubmit = () => {
    submitAppFeedback({
      rating,
      categories: selectedCategories,
      notes,
    });
    setSubmitted(true);
  };

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}>
      <View style={styles.header}>
        <IconCircleButton
          icon="arrow-left"
          accessibilityLabel="Back"
          onPress={() => navigation.goBack()}
        />
        <Text style={[typography.headlineMd, styles.headerTitle]}>
          App feedback
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.intro}>
          <Text style={[typography.headlineLg, styles.headline]}>
            Help us make Vibelo better.
          </Text>
          <Text style={[typography.bodyMd, styles.subtitle]}>
            Sharing feedback is completely optional.
          </Text>
        </View>

        {/* Star Rating */}
        <View style={styles.section}>
          <Text style={[typography.labelMd, styles.label]}>
            Overall experience
          </Text>
          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map(star => {
              const active = star <= rating;
              return (
                <Pressable
                  key={star}
                  accessibilityRole="button"
                  accessibilityLabel={`${star} star${star > 1 ? 's' : ''}`}
                  onPress={() => setRating(star)}
                  style={[styles.starBtn, active && styles.starBtnActive]}>
                  <MaterialIcons
                    name={active ? 'star' : 'star-border'}
                    size={22}
                    color={
                      active ? colors.onPrimary : colors.onSurfaceVariant
                    }
                  />
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Categories */}
        <View style={styles.section}>
          <Text style={[typography.labelMd, styles.label]}>
            What is your feedback about?
          </Text>
          <View style={styles.chipsWrap}>
            {FEEDBACK_CATEGORIES.map(cat => (
              <FilterChip
                key={cat}
                label={cat}
                active={selectedCategories.includes(cat)}
                onPress={() => toggleCategory(cat)}
              />
            ))}
          </View>
        </View>

        {/* Notes */}
        <View style={styles.section}>
          <Text style={[typography.labelMd, styles.label]}>
            Your thoughts (optional)
          </Text>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="Tell us what you love or what we could improve..."
            placeholderTextColor={colors.onSurfaceVariant}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            style={[typography.bodyMd, styles.textarea]}
          />
        </View>

        {submitted ? (
          <View style={styles.thanksBanner}>
            <MaterialIcons
              name="check-circle"
              size={20}
              color={colors.onSuccess}
            />
            <Text style={[typography.labelMd, styles.thanksText]}>
              Thank you for helping us improve Vibelo!
            </Text>
          </View>
        ) : null}

        <SoftButton
          label={submitted ? 'Submitted' : 'Submit Feedback'}
          variant="primary"
          onPress={handleSubmit}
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
  intro: {
    gap: 4,
  },
  headline: {
    color: colors.onSurface,
  },
  subtitle: {
    color: colors.onSurfaceVariant,
  },
  section: {
    gap: space.xs,
  },
  label: {
    color: colors.onSurface,
  },
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
  },
  starBtn: {
    width: 46,
    height: 46,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  starBtnActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  textarea: {
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: space.md,
    paddingVertical: 12,
    minHeight: 112,
    color: colors.onSurface,
    marginTop: 4,
  },
  thanksBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: radii.lg,
    backgroundColor: colors.success,
    paddingHorizontal: space.md,
    paddingVertical: 12,
  },
  thanksText: {
    flex: 1,
    color: colors.onSuccess,
  },
});
