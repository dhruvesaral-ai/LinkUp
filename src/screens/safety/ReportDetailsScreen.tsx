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
import { ReportCreatorSheet } from '../../components/safety/ReportCreatorSheet';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { SoftButton } from '../../components/SoftButton';
import { useProfileSettings } from '../../context/ProfileSettingsContext';
import {
  type ReportCategory,
  useSupportSafety,
} from '../../context/SupportSafetyContext';
import { useToast } from '../../context/ToastContext';
import { findMockCreator } from '../../data/mockCreators';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'ReportDetails'>;

export function ReportDetailsScreen({ navigation, route }: Props) {
  const { creatorId, creatorName, creatorAvatarUri, category, relatedSession } =
    route.params;
  const { submitReport } = useSupportSafety();
  const { blockCreatorAccount } = useProfileSettings();
  const { showToast } = useToast();

  const [selectedCategory, setSelectedCategory] = useState<ReportCategory>(
    category as ReportCategory,
  );
  const [notes, setNotes] = useState('');
  const [attachedEvidence, setAttachedEvidence] = useState<string | null>(null);
  const [alsoBlock, setAlsoBlock] = useState(true);
  const [changeOpen, setChangeOpen] = useState(false);

  const handleSubmit = () => {
    if (alsoBlock && creatorId) {
      const mockCreator = findMockCreator(creatorId);
      if (mockCreator) {
        blockCreatorAccount(mockCreator);
      }
    }

    const report = submitReport({
      creatorId,
      creatorName,
      category: selectedCategory,
      details: notes,
      relatedSession,
      attachmentLabel: attachedEvidence ?? undefined,
      blockedCreator: alsoBlock,
    });

    showToast({ variant: 'report_submitted' });

    navigation.replace('ReportSubmitted', {
      reference: report.reference,
      creatorId,
      creatorName,
      creatorAvatarUri,
      alreadyBlocked: alsoBlock,
    });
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
          Report details
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {/* Selected Reason */}
        <View style={styles.reasonBanner}>
          <View style={styles.reasonCopy}>
            <Text style={[typography.labelSm, styles.reasonOverline]}>
              Selected reason
            </Text>
            <Text style={[typography.titleMd, styles.reasonValue]}>
              {selectedCategory}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => setChangeOpen(true)}>
            <Text style={[typography.labelSm, styles.changeLink]}>Change</Text>
          </Pressable>
        </View>

        {/* Related Session */}
        {relatedSession ? (
          <View style={styles.sessionRow}>
            <Text style={[typography.bodyMd, styles.sessionLabel]}>
              Related session
            </Text>
            <Text style={[typography.labelMd, styles.sessionValue]}>
              {relatedSession}
            </Text>
          </View>
        ) : null}

        {/* Optional Additional Details */}
        <View style={styles.field}>
          <Text style={[typography.labelMd, styles.label]}>
            Additional details (optional)
          </Text>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="Share any context that helps our safety team..."
            placeholderTextColor={colors.onSurfaceVariant}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            style={[typography.bodyMd, styles.textarea]}
          />
        </View>

        {/* Optional Evidence */}
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            setAttachedEvidence(prev =>
              prev ? null : 'conversation_reference.txt',
            )
          }
          style={({ pressed }) => [
            styles.attachBtn,
            attachedEvidence && styles.attachBtnActive,
            pressed && styles.pressed,
          ]}>
          <MaterialIcons
            name={attachedEvidence ? 'check-circle' : 'attach-file'}
            size={20}
            color={attachedEvidence ? colors.success : colors.onSurfaceVariant}
          />
          <Text style={[typography.labelMd, styles.attachText]}>
            {attachedEvidence
              ? `Attached: ${attachedEvidence} (Tap to remove)`
              : 'Attach message or screenshot (optional)'}
          </Text>
        </Pressable>

        {/* Block Checkbox Card */}
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: alsoBlock }}
          onPress={() => setAlsoBlock(prev => !prev)}
          style={styles.blockCard}>
          <View style={[styles.checkbox, alsoBlock && styles.checkboxChecked]}>
            {alsoBlock ? (
              <MaterialIcons name="check" size={14} color={colors.surface} />
            ) : null}
          </View>
          <View style={styles.blockCopy}>
            <Text style={[typography.labelMd, styles.blockTitle]}>
              Block {creatorName}
            </Text>
            <Text style={[typography.bodySm, styles.blockSub]}>
              They won’t be able to message or call you.
            </Text>
          </View>
        </Pressable>

        <Text style={[typography.bodySm, styles.disclaimer]}>
          Reports are handled privately and reviewed by our moderation team. You
          do not need to upload sensitive or explicit content.
        </Text>

        <SoftButton
          label="Submit Report"
          variant="primary"
          onPress={handleSubmit}
        />
      </ScrollView>

      <ReportCreatorSheet
        visible={changeOpen}
        creatorName={creatorName}
        creatorAvatarUri={creatorAvatarUri}
        initialCategory={selectedCategory}
        onContinue={cat => {
          setSelectedCategory(cat);
          setChangeOpen(false);
        }}
        onClose={() => setChangeOpen(false)}
      />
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
    gap: space.md,
  },
  reasonBanner: {
    borderRadius: radii.xl,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: space.md,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  reasonCopy: {
    flex: 1,
    gap: 2,
  },
  reasonOverline: {
    color: colors.onPrimaryLight,
  },
  reasonValue: {
    color: colors.onPrimaryLight,
  },
  changeLink: {
    color: colors.onPrimaryLight,
    textDecorationLine: 'underline',
  },
  sessionRow: {
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: space.md,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sessionLabel: {
    color: colors.onSurfaceVariant,
  },
  sessionValue: {
    color: colors.onSurface,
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
    minHeight: 112,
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
  blockCard: {
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceSecondary,
    paddingHorizontal: space.md,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkboxChecked: {
    backgroundColor: colors.onSurface,
    borderColor: colors.onSurface,
  },
  blockCopy: {
    flex: 1,
    gap: 2,
  },
  blockTitle: {
    color: colors.onSurfaceSecondary,
  },
  blockSub: {
    color: colors.onSurfaceSecondary,
  },
  disclaimer: {
    color: colors.onSurfaceVariant,
  },
  pressed: {
    opacity: 0.85,
  },
});
