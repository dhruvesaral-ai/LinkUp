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
import { BottomSheetModal } from '../../components/BottomSheetModal';
import { IconCircleButton } from '../../components/IconCircleButton';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { SoftButton } from '../../components/SoftButton';
import { useProfileSettings } from '../../context/ProfileSettingsContext';
import {
  HELP_CATEGORIES,
  type HelpCategory,
  useSupportSafety,
} from '../../context/SupportSafetyContext';
import { useWallet } from '../../context/WalletContext';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'ContactSupport'>;

export function ContactSupportScreen({ navigation, route }: Props) {
  const { displayName, email } = useProfileSettings();
  const { transactions } = useWallet();
  const { createTicket } = useSupportSafety();

  const initialCat = (route.params?.initialCategory ??
    'Coins & payments') as HelpCategory;
  const [category, setCategory] = useState<HelpCategory>(
    HELP_CATEGORIES.includes(initialCat) ? initialCat : 'Coins & payments',
  );
  const [subject, setSubject] = useState(route.params?.initialSubject ?? '');
  const [relatedRef, setRelatedRef] = useState(
    route.params?.relatedRef ?? 'None',
  );
  const [description, setDescription] = useState('');
  const [attachedFile, setAttachedFile] = useState<string | null>(null);
  const [catPickerOpen, setCatPickerOpen] = useState(false);
  const [txnPickerOpen, setTxnPickerOpen] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const relatedOptions = useMemo(() => {
    const recent = transactions.slice(0, 4).map(txn => {
      const sign = txn.coinsDelta >= 0 ? `+${txn.coinsDelta}` : `${txn.coinsDelta}`;
      return `${txn.title} · ${sign} coins (${txn.id})`;
    });
    return [...recent, 'None'];
  }, [transactions]);

  const handleSubmit = () => {
    if (!subject.trim() || !description.trim()) {
      setErrorText('Please enter a short subject and describe what happened.');
      return;
    }
    setErrorText(null);
    const created = createTicket({
      category,
      subject,
      description,
      relatedRef,
      attachmentLabel: attachedFile ?? undefined,
    });
    navigation.replace('SupportRequestSubmitted', {
      ticketId: created.id,
      reference: created.reference,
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
          Contact support
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {/* Authenticated Account Note */}
        <View style={styles.accountBanner}>
          <MaterialIcons
            name="verified-user"
            size={20}
            color={colors.onSurfaceSecondary}
          />
          <Text style={[typography.bodySm, styles.accountBannerText]}>
            Submitting as {displayName} ({email})
          </Text>
        </View>

        {/* Issue Category */}
        <View style={styles.field}>
          <Text style={[typography.labelMd, styles.label]}>Issue category</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => setCatPickerOpen(true)}
            style={styles.selectBox}>
            <Text style={[typography.bodyMd, styles.selectText]}>
              {category}
            </Text>
            <MaterialIcons
              name="keyboard-arrow-down"
              size={22}
              color={colors.onSurfaceVariant}
            />
          </Pressable>
        </View>

        {/* Subject */}
        <View style={styles.field}>
          <Text style={[typography.labelMd, styles.label]}>Subject</Text>
          <TextInput
            value={subject}
            onChangeText={setSubject}
            placeholder="Brief summary of your issue"
            placeholderTextColor={colors.onSurfaceVariant}
            style={[typography.bodyMd, styles.inputBox]}
          />
        </View>

        {/* Related Transaction or Call */}
        <View style={styles.field}>
          <Text style={[typography.labelMd, styles.label]}>
            Related transaction or call (optional)
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => setTxnPickerOpen(true)}
            style={styles.selectBox}>
            <Text
              numberOfLines={1}
              style={[typography.bodyMd, styles.selectText]}>
              {relatedRef}
            </Text>
            <MaterialIcons
              name="keyboard-arrow-down"
              size={22}
              color={colors.onSurfaceVariant}
            />
          </Pressable>
        </View>

        {/* Description */}
        <View style={styles.field}>
          <Text style={[typography.labelMd, styles.label]}>Description</Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="Tell us what happened..."
            placeholderTextColor={colors.onSurfaceVariant}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            style={[typography.bodyMd, styles.inputBox, styles.textarea]}
          />
          <Text style={[typography.bodySm, styles.helperNote]}>
            Never share passwords, OTPs, or payment card numbers.
          </Text>
        </View>

        {/* Optional Screenshot Attachment */}
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            setAttachedFile(prev =>
              prev ? null : 'screenshot_reference.png (1.2 MB)',
            )
          }
          style={({ pressed }) => [
            styles.attachBtn,
            attachedFile && styles.attachBtnActive,
            pressed && styles.pressed,
          ]}>
          <MaterialIcons
            name={attachedFile ? 'check-circle' : 'attach-file'}
            size={20}
            color={attachedFile ? colors.success : colors.onSurfaceVariant}
          />
          <Text style={[typography.labelMd, styles.attachText]}>
            {attachedFile
              ? `Attached: ${attachedFile} (Tap to remove)`
              : 'Attach screenshot (optional)'}
          </Text>
        </Pressable>

        {errorText ? (
          <Text style={[typography.bodySm, styles.errorText]}>{errorText}</Text>
        ) : null}

        <SoftButton
          label="Submit Request"
          variant="primary"
          onPress={handleSubmit}
          style={styles.submitBtn}
        />
      </ScrollView>

      {/* Category Picker Sheet */}
      <BottomSheetModal
        visible={catPickerOpen}
        onClose={() => setCatPickerOpen(false)}>
        <Text style={[typography.titleLg, styles.sheetTitle]}>
          Choose issue category
        </Text>
        <View style={styles.sheetList}>
          {HELP_CATEGORIES.map((item, idx) => {
            const active = category === item;
            return (
              <React.Fragment key={item}>
                {idx > 0 ? <View style={styles.divider} /> : null}
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    setCategory(item);
                    setCatPickerOpen(false);
                  }}
                  style={[styles.sheetRow, active && styles.sheetRowActive]}>
                  <Text style={[typography.labelMd, styles.sheetRowText]}>
                    {item}
                  </Text>
                  {active ? (
                    <MaterialIcons
                      name="check"
                      size={20}
                      color={colors.onSurface}
                    />
                  ) : null}
                </Pressable>
              </React.Fragment>
            );
          })}
        </View>
      </BottomSheetModal>

      {/* Related Transaction Picker Sheet */}
      <BottomSheetModal
        visible={txnPickerOpen}
        onClose={() => setTxnPickerOpen(false)}>
        <Text style={[typography.titleLg, styles.sheetTitle]}>
          Select related activity
        </Text>
        <View style={styles.sheetList}>
          {relatedOptions.map((item, idx) => {
            const active = relatedRef === item;
            return (
              <React.Fragment key={item}>
                {idx > 0 ? <View style={styles.divider} /> : null}
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    setRelatedRef(item);
                    setTxnPickerOpen(false);
                  }}
                  style={[styles.sheetRow, active && styles.sheetRowActive]}>
                  <Text
                    numberOfLines={2}
                    style={[typography.bodyMd, styles.sheetRowText]}>
                    {item}
                  </Text>
                  {active ? (
                    <MaterialIcons
                      name="check"
                      size={20}
                      color={colors.onSurface}
                    />
                  ) : null}
                </Pressable>
              </React.Fragment>
            );
          })}
        </View>
      </BottomSheetModal>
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
  accountBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceSecondary,
    paddingHorizontal: space.md,
    paddingVertical: 12,
  },
  accountBannerText: {
    flex: 1,
    color: colors.onSurfaceSecondary,
  },
  field: {
    gap: 6,
  },
  label: {
    color: colors.onSurface,
  },
  selectBox: {
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: space.md,
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  selectText: {
    flex: 1,
    color: colors.onSurface,
  },
  inputBox: {
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: space.md,
    paddingVertical: 12,
    color: colors.onSurface,
  },
  textarea: {
    minHeight: 110,
  },
  helperNote: {
    color: colors.onSurfaceVariant,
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
  submitBtn: {
    marginTop: space.xs,
  },
  sheetTitle: {
    color: colors.onSurface,
  },
  sheetList: {
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceCard,
    overflow: 'hidden',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  sheetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    paddingHorizontal: space.md,
    paddingVertical: 14,
  },
  sheetRowActive: {
    backgroundColor: colors.primaryLight,
  },
  sheetRowText: {
    flex: 1,
    color: colors.onSurface,
  },
  pressed: {
    opacity: 0.85,
  },
});
