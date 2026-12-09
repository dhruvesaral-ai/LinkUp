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
import { IconCircleButton } from '../../components/IconCircleButton';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { SoftButton } from '../../components/SoftButton';
import { useSupportSafety } from '../../context/SupportSafetyContext';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'RequestAccountReview'>;

export function RequestAccountReviewScreen({ navigation }: Props) {
  const { restriction, submitAccountReview } = useSupportSafety();
  const [explanation, setExplanation] = useState('');
  const [attachment, setAttachment] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(restriction.appealSubmitted);
  const [errorText, setErrorText] = useState<string | null>(null);

  const handleSubmit = () => {
    if (!explanation.trim()) {
      setErrorText('Please share a brief explanation for our safety team.');
      return;
    }
    setErrorText(null);
    submitAccountReview(explanation, attachment ?? undefined);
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
          Request review
        </Text>
      </View>

      {submitted ? (
        <View style={styles.doneContainer}>
          <View style={styles.doneContent}>
            <View style={styles.doneCircle}>
              <MaterialIcons name="check" size={32} color={colors.onSuccess} />
            </View>
            <View style={styles.doneCopy}>
              <Text style={[typography.headlineMd, styles.doneTitle]}>
                Review request submitted
              </Text>
              <Text style={[typography.bodyMd, styles.doneBody]}>
                Our safety team will review your request and send an update to
                your registered email.
              </Text>
            </View>
          </View>
          <SoftButton
            label="Done"
            variant="primary"
            onPress={() => navigation.goBack()}
          />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.refCard}>
            <Text style={[typography.bodyMd, styles.refLabel]}>
              Restriction reference
            </Text>
            <Text style={[typography.labelMd, styles.refValue]}>
              {restriction.reference}
            </Text>
          </View>

          <View style={styles.field}>
            <Text style={[typography.labelMd, styles.label]}>
              Your explanation
            </Text>
            <TextInput
              value={explanation}
              onChangeText={setExplanation}
              placeholder="Share why you believe this restriction should be reviewed..."
              placeholderTextColor={colors.onSurfaceVariant}
              multiline
              numberOfLines={5}
              textAlignVertical="top"
              style={[typography.bodyMd, styles.textarea]}
            />
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={() =>
              setAttachment(prev => (prev ? null : 'supporting_context.png'))
            }
            style={({ pressed }) => [
              styles.attachBtn,
              attachment && styles.attachBtnActive,
              pressed && styles.pressed,
            ]}>
            <MaterialIcons
              name={attachment ? 'check-circle' : 'attach-file'}
              size={20}
              color={attachment ? colors.success : colors.onSurfaceVariant}
            />
            <Text style={[typography.labelMd, styles.attachText]}>
              {attachment
                ? `Attached: ${attachment} (Tap to remove)`
                : 'Add supporting information (optional)'}
            </Text>
          </Pressable>

          {errorText ? (
            <Text style={[typography.bodySm, styles.errorText]}>{errorText}</Text>
          ) : null}

          <SoftButton
            label="Submit Review Request"
            variant="primary"
            onPress={handleSubmit}
          />
        </ScrollView>
      )}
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
  refCard: {
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceSecondary,
    paddingHorizontal: space.md,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  refLabel: {
    color: colors.onSurfaceSecondary,
  },
  refValue: {
    color: colors.onSurfaceSecondary,
  },
  field: {
    gap: 6,
  },
  label: {
    color: colors.onSurface,
  },
  textarea: {
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: space.md,
    paddingVertical: 12,
    minHeight: 132,
    color: colors.onSurface,
  },
  attachBtn: {
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: space.md,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  attachBtnActive: {
    backgroundColor: colors.primaryLight,
  },
  attachText: {
    color: colors.onSurface,
  },
  errorText: {
    color: colors.error,
  },
  doneContainer: {
    flex: 1,
    paddingHorizontal: space.pageMargin,
    paddingBottom: space.lg,
    justifyContent: 'space-between',
  },
  doneContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.lg,
  },
  doneCircle: {
    width: 68,
    height: 68,
    borderRadius: radii.pill,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneCopy: {
    alignItems: 'center',
    gap: 6,
    maxWidth: 290,
  },
  doneTitle: {
    color: colors.onSurface,
    textAlign: 'center',
  },
  doneBody: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
});
