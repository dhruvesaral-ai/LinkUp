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
import { useWallet } from '../../context/WalletContext';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'PaymentSupport'>;

const SUPPORT_ISSUES = [
  'Payment completed but coins not received',
  'Payment failed',
  'Incorrect coin deduction',
  'Duplicate purchase',
  'Refund enquiry',
];

/** Payment-specific help screen with transaction selection, issue picker, and inline support confirmation. */
export function PaymentSupportScreen({ navigation, route }: Props) {
  const { transactions } = useWallet();
  const recentTxns = transactions.slice(0, 3);
  const initialTxnId =
    route.params?.selectedTransactionId ?? recentTxns[0]?.id ?? '';

  const [selectedTxnId, setSelectedTxnId] = useState(initialTxnId);
  const [selectedIssue, setSelectedIssue] = useState(SUPPORT_ISSUES[0]);
  const [note, setNote] = useState('');
  const [focused, setFocused] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}>
      <View style={styles.header}>
        <IconCircleButton
          icon="arrow-left"
          accessibilityLabel="Back to My Wallet"
          onPress={() => navigation.goBack()}
        />
        <Text style={[typography.headlineMd, styles.headerTitle]}>
          Payment support
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        {recentTxns.length > 0 ? (
          <View style={styles.section}>
            <Text style={[typography.titleMd, styles.sectionTitle]}>
              Select a recent transaction
            </Text>
            <View style={styles.txnList}>
              {recentTxns.map(txn => {
                const active = txn.id === selectedTxnId;
                const delta = `${
                  txn.coinsDelta > 0 ? '+' : '−'
                }${Math.abs(txn.coinsDelta)} coins`;
                return (
                  <Pressable
                    key={txn.id}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: active }}
                    onPress={() => setSelectedTxnId(txn.id)}
                    style={[
                      styles.txnOption,
                      active ? styles.txnOptionActive : styles.txnOptionIdle,
                    ]}>
                    <View style={styles.txnCopy}>
                      <Text
                        style={[
                          typography.labelMd,
                          active ? styles.activeText : styles.idleText,
                        ]}>
                        {txn.title} · {delta}
                      </Text>
                      <Text
                        style={[
                          typography.bodySm,
                          active ? styles.activeSubtext : styles.idleSubtext,
                        ]}>
                        {txn.timeLabel}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.radio,
                        active ? styles.radioActive : styles.radioIdle,
                      ]}>
                      {active ? (
                        <MaterialIcons
                          name="check"
                          size={14}
                          color={colors.surfaceCard}
                        />
                      ) : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : null}

        <View style={styles.section}>
          <Text style={[typography.titleMd, styles.sectionTitle]}>
            What do you need help with?
          </Text>
          <View style={styles.issuesCard}>
            {SUPPORT_ISSUES.map((issue, idx) => {
              const active = issue === selectedIssue;
              return (
                <React.Fragment key={issue}>
                  {idx > 0 ? <View style={styles.divider} /> : null}
                  <Pressable
                    accessibilityRole="radio"
                    accessibilityState={{ checked: active }}
                    onPress={() => setSelectedIssue(issue)}
                    style={[
                      styles.issueRow,
                      active && styles.issueRowActive,
                    ]}>
                    <Text
                      style={[
                        typography.labelMd,
                        active ? styles.activeText : styles.idleText,
                        styles.issueLabel,
                      ]}>
                      {issue}
                    </Text>
                    <View
                      style={[
                        styles.radio,
                        active ? styles.radioActive : styles.radioIdle,
                      ]}>
                      {active ? (
                        <MaterialIcons
                          name="check"
                          size={14}
                          color={colors.surfaceCard}
                        />
                      ) : null}
                    </View>
                  </Pressable>
                </React.Fragment>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[typography.labelMd, styles.idleText]}>
            Additional details (optional)
          </Text>
          <TextInput
            value={note}
            onChangeText={setNote}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder="Share any helpful details about what happened..."
            placeholderTextColor={colors.muted}
            multiline
            numberOfLines={3}
            maxLength={400}
            style={[styles.noteInput, focused && styles.noteInputFocused]}
          />
        </View>

        {submitted ? (
          <View style={styles.confirmBanner}>
            <MaterialIcons
              name="check-circle"
              size={20}
              color={colors.onSuccess}
            />
            <Text style={[typography.labelMd, styles.confirmText]}>
              Support request sent. We&apos;ll reply within 2 hours.
            </Text>
          </View>
        ) : null}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Contact Support"
          onPress={() => setSubmitted(true)}
          style={({ pressed }) => [
            styles.submitBtn,
            pressed && styles.submitBtnPressed,
          ]}>
          <MaterialIcons
            name="support-agent"
            size={20}
            color={colors.onPrimary}
          />
          <Text style={[typography.labelLg, styles.submitText]}>
            Contact Support
          </Text>
        </Pressable>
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
    gap: space.section,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    color: colors.onSurface,
  },
  txnList: {
    gap: 8,
  },
  txnOption: {
    borderRadius: radii.xl,
    paddingHorizontal: space.md,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  txnOptionIdle: {
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  txnOptionActive: {
    backgroundColor: colors.primaryLight,
    borderWidth: 2,
    borderColor: colors.primaryDark,
  },
  txnCopy: {
    flex: 1,
    gap: 2,
  },
  activeText: {
    color: colors.onPrimaryLight,
  },
  idleText: {
    color: colors.onSurface,
  },
  activeSubtext: {
    color: colors.onPrimaryLight,
    fontVariant: ['tabular-nums'],
  },
  idleSubtext: {
    color: colors.onSurfaceVariant,
    fontVariant: ['tabular-nums'],
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioIdle: {
    borderWidth: 2,
    borderColor: colors.border,
  },
  radioActive: {
    backgroundColor: colors.onPrimary,
  },
  issuesCard: {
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
  issueRow: {
    paddingHorizontal: space.md,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  issueRowActive: {
    backgroundColor: colors.primaryLight,
  },
  issueLabel: {
    flex: 1,
  },
  noteInput: {
    minHeight: 88,
    paddingHorizontal: space.md,
    paddingVertical: 12,
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.onSurface,
    textAlignVertical: 'top',
    ...typography.bodyMd,
  },
  noteInputFocused: {
    borderColor: colors.primaryDark,
  },
  confirmBanner: {
    borderRadius: radii.xl,
    backgroundColor: colors.success,
    paddingHorizontal: space.md,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  confirmText: {
    color: colors.onSuccess,
    flex: 1,
  },
  submitBtn: {
    width: '100%',
    minHeight: 52,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: space.lg,
    paddingVertical: 12,
  },
  submitBtnPressed: {
    backgroundColor: colors.primaryDark,
  },
  submitText: {
    color: colors.onPrimary,
  },
});
