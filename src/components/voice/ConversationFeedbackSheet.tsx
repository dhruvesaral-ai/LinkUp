import React, { useState } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { BottomSheetModal } from '../BottomSheetModal';
import { colors, radii, space, typography } from '../../theme/tokens';

const VOICE_FEEDBACK_TAGS = [
  'Friendly',
  'Great listener',
  'Engaging conversation',
  'Respectful',
  'Poor connection',
];

const VIDEO_FEEDBACK_TAGS = [
  'Friendly',
  'Clear video',
  'Great listener',
  'Audio lag',
  'Pixelated',
];

type Props = {
  visible: boolean;
  creatorName: string;
  creatorAvatarUri: string;
  mode?: 'voice' | 'video';
  onSubmit: (payload: { rating: number; tags: string[]; note: string }) => void;
  onSkip: () => void;
};

export function ConversationFeedbackSheet({
  visible,
  creatorName,
  creatorAvatarUri,
  mode = 'voice',
  onSubmit,
  onSkip,
}: Props) {
  const isVideo = mode === 'video';
  const tags = isVideo ? VIDEO_FEEDBACK_TAGS : VOICE_FEEDBACK_TAGS;
  const [rating, setRating] = useState(5);
  const [selectedTags, setSelectedTags] = useState<string[]>(
    isVideo ? ['Friendly', 'Clear video'] : ['Friendly', 'Engaging conversation'],
  );
  const [note, setNote] = useState('');
  const [focused, setFocused] = useState(false);

  const toggleTag = (tag: string) => {
    setSelectedTags(current =>
      current.includes(tag)
        ? current.filter(item => item !== tag)
        : [...current, tag],
    );
  };

  return (
    <BottomSheetModal visible={visible} onClose={onSkip}>
      <View style={styles.hero}>
        <Image
          source={{ uri: creatorAvatarUri }}
          style={styles.avatar}
          resizeMode="cover"
        />
        <Text style={[typography.titleLg, styles.title]}>
          {isVideo ? 'How was your video call?' : 'How was your conversation?'}
        </Text>
        <Text style={[typography.bodySm, styles.subtext]}>{creatorName}</Text>
      </View>

      <View style={styles.starsRow} accessibilityRole="radiogroup">
        {[1, 2, 3, 4, 5].map(star => {
          const filled = star <= rating;
          return (
            <Pressable
              key={star}
              accessibilityRole="radio"
              accessibilityState={{ selected: rating === star }}
              accessibilityLabel={`${star} ${star === 1 ? 'star' : 'stars'}`}
              onPress={() => setRating(star)}
              style={styles.starBtn}>
              <MaterialIcons
                name={filled ? 'star' : 'star-border'}
                size={32}
                color={filled ? colors.primaryDark : colors.border}
              />
            </Pressable>
          );
        })}
      </View>

      <View style={styles.tagsSection}>
        {isVideo ? (
          <Text style={[typography.labelSm, styles.tagsCaption]}>
            Conversation &amp; video quality
          </Text>
        ) : null}
        <View style={styles.tagsWrap}>
          {tags.map(tag => {
            const active = selectedTags.includes(tag);
            return (
              <Pressable
                key={tag}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => toggleTag(tag)}
                style={[styles.tag, active ? styles.tagActive : styles.tagIdle]}>
                <Text
                  style={[
                    typography.labelSm,
                    active ? styles.tagTextActive : styles.tagTextIdle,
                  ]}>
                  {tag}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <TextInput
        value={note}
        onChangeText={setNote}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder="Share a quick note (optional)..."
        placeholderTextColor={colors.muted}
        multiline
        numberOfLines={2}
        maxLength={300}
        style={[styles.noteInput, focused && styles.noteInputFocused]}
      />

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Submit Feedback"
          onPress={() => onSubmit({ rating, tags: selectedTags, note })}
          style={({ pressed }) => [
            styles.submitBtn,
            pressed && styles.submitBtnPressed,
          ]}>
          <Text style={[typography.labelLg, styles.submitText]}>
            Submit Feedback
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Skip"
          onPress={onSkip}
          style={styles.skipBtn}>
          <Text style={[typography.labelMd, styles.skipText]}>Skip</Text>
        </Pressable>
      </View>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    gap: 6,
    paddingTop: space.xs,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceSecondary,
  },
  title: {
    color: colors.onSurface,
    textAlign: 'center',
  },
  subtext: {
    color: colors.onSurfaceVariant,
  },
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
  },
  starBtn: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagsSection: {
    gap: space.sm,
  },
  tagsCaption: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: space.sm,
  },
  tag: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radii.pill,
  },
  tagActive: {
    backgroundColor: colors.primary,
  },
  tagIdle: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tagTextActive: {
    color: colors.onPrimary,
  },
  tagTextIdle: {
    color: colors.onSurfaceVariant,
  },
  noteInput: {
    minHeight: 68,
    paddingHorizontal: space.md,
    paddingVertical: 10,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.onSurface,
    textAlignVertical: 'top',
    ...typography.bodyMd,
  },
  noteInputFocused: {
    borderColor: colors.primaryDark,
  },
  actions: {
    gap: space.sm,
  },
  submitBtn: {
    width: '100%',
    minHeight: 52,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
    paddingVertical: 12,
  },
  submitBtnPressed: {
    backgroundColor: colors.primaryDark,
  },
  submitText: {
    color: colors.onPrimary,
  },
  skipBtn: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipText: {
    color: colors.onSurfaceVariant,
  },
});
