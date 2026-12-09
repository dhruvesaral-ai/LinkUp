import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { IconCircleButton } from '../../components/IconCircleButton';
import { FinalDeleteAccountSheet } from '../../components/profile/FinalDeleteAccountSheet';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { useProfileSettings } from '../../context/ProfileSettingsContext';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'DeleteAccount'>;

const CONSEQUENCES = [
  { icon: 'person-remove', text: 'Profile information will be deleted.' },
  {
    icon: 'chat-bubble-outline',
    text: 'Access to conversations and call history will be lost.',
  },
  {
    icon: 'monetization-on',
    text: 'Remaining coins may be forfeited, subject to applicable refund policies.',
  },
  {
    icon: 'gavel',
    text: 'Some transaction or safety records may be retained where legally required.',
  },
];

/** Transparent account deletion consequences and confirmation screen. */
export function DeleteAccountScreen({ navigation }: Props) {
  const { email } = useProfileSettings();
  const [reason, setReason] = useState('');
  const [understood, setUnderstood] = useState(false);
  const [finalSheetOpen, setFinalSheetOpen] = useState(false);

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}>
      <View style={styles.header}>
        <IconCircleButton
          icon="arrow-left"
          accessibilityLabel="Back to Account Settings"
          onPress={() => navigation.goBack()}
        />
        <Text style={[typography.headlineMd, styles.headerTitle]}>
          Delete account
        </Text>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          <View style={styles.copy}>
            <Text style={[typography.headlineLg, styles.headline]}>
              Delete your account?
            </Text>
            <Text style={[typography.bodyMd, styles.supporting]}>
              Please review what happens when you delete your Vibelo account:
            </Text>
          </View>

          <View style={styles.consequencesCard}>
            {CONSEQUENCES.map((item, idx) => (
              <React.Fragment key={item.text}>
                {idx > 0 ? <View style={styles.divider} /> : null}
                <View style={styles.consequenceRow}>
                  <MaterialIcons
                    name={item.icon}
                    size={20}
                    color={colors.onSurfaceVariant}
                  />
                  <Text style={[typography.bodyMd, styles.consequenceText]}>
                    {item.text}
                  </Text>
                </View>
              </React.Fragment>
            ))}
          </View>

          <View style={styles.field}>
            <Text style={[typography.labelMd, styles.fieldLabel]}>
              Reason for leaving (optional)
            </Text>
            <TextInput
              value={reason}
              onChangeText={setReason}
              placeholder="Share feedback if you'd like..."
              placeholderTextColor={colors.muted}
              multiline
              numberOfLines={2}
              maxLength={300}
              style={styles.input}
            />
          </View>

          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: understood }}
            onPress={() => setUnderstood(prev => !prev)}
            style={styles.checkCard}>
            <View
              style={[
                styles.checkbox,
                understood ? styles.checkboxChecked : styles.checkboxIdle,
              ]}>
              {understood ? (
                <MaterialIcons name="check" size={14} color={colors.onPrimary} />
              ) : null}
            </View>
            <Text style={[typography.bodySm, styles.checkLabel]}>
              I understand that deleting my account is permanent once processed.
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>

      <View style={styles.footer}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Continue to Delete Account"
          disabled={!understood}
          onPress={() => setFinalSheetOpen(true)}
          style={({ pressed }) => [
            styles.continueBtn,
            !understood && styles.continueBtnDisabled,
            pressed && understood && styles.continueBtnPressed,
          ]}>
          <Text style={[typography.labelLg, styles.continueText]}>
            Continue to Delete Account
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.goBack()}
          style={styles.cancelBtn}>
          <Text style={[typography.labelMd, styles.cancelText]}>Cancel</Text>
        </Pressable>
      </View>

      <FinalDeleteAccountSheet
        visible={finalSheetOpen}
        email={email}
        onConfirmDelete={() => {
          setFinalSheetOpen(false);
          navigation.replace('AccountDeletionSubmitted');
        }}
        onCancel={() => setFinalSheetOpen(false)}
      />
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surface,
  },
  flex: {
    flex: 1,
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
    paddingTop: space.lg,
    paddingBottom: space.xl,
    gap: 20,
  },
  copy: {
    gap: 6,
  },
  headline: {
    color: colors.onSurface,
  },
  supporting: {
    color: colors.onSurfaceVariant,
  },
  consequencesCard: {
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
  consequenceRow: {
    paddingHorizontal: space.md,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  consequenceText: {
    flex: 1,
    color: colors.onSurface,
  },
  field: {
    gap: 6,
  },
  fieldLabel: {
    color: colors.onSurface,
  },
  input: {
    minHeight: 72,
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: space.md,
    paddingVertical: 12,
    color: colors.onSurface,
    textAlignVertical: 'top',
    ...typography.bodyMd,
  },
  checkCard: {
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
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  checkboxIdle: {
    backgroundColor: colors.surfaceCard,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
  },
  checkLabel: {
    flex: 1,
    color: colors.onSurfaceSecondary,
  },
  footer: {
    paddingHorizontal: space.pageMargin,
    paddingTop: space.sm,
    paddingBottom: space.xl,
    gap: space.sm,
  },
  continueBtn: {
    width: '100%',
    minHeight: 52,
    borderRadius: radii.pill,
    backgroundColor: colors.error,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
    paddingVertical: 12,
  },
  continueBtnDisabled: {
    opacity: 0.45,
  },
  continueBtnPressed: {
    opacity: 0.9,
  },
  continueText: {
    color: colors.onError,
  },
  cancelBtn: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    color: colors.onSurfaceVariant,
  },
});
