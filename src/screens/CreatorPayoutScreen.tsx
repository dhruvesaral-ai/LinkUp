import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenSafeArea } from '../components/ScreenSafeArea';
import { StickerCard } from '../components/StickerCard';
import { useProfileContext } from '../context/ProfileContext';
import type { RootStackParamList } from '../navigation/types';
import { colors, radii, space, type } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'CreatorPayout'>;

const UPI_PATTERN = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z0-9.-]{2,64}$/;
const ACCOUNT_NUMBER_PATTERN = /^\d{9,18}$/;
const IFSC_PATTERN = /^[A-Z]{4}0[A-Z0-9]{6}$/;

export function CreatorPayoutScreen({ navigation }: Props) {
  const { profile, updateCreator } = useProfileContext();
  const existingBank = profile?.creatorBank;
  const existingUpi = profile?.creatorUpiId ?? '';

  const [upiId, setUpiId] = useState(existingUpi);
  const [accountHolderName, setAccountHolderName] = useState(
    existingBank?.accountHolderName ?? '',
  );
  const [accountNumber, setAccountNumber] = useState('');
  const [ifsc, setIfsc] = useState(existingBank?.ifsc ?? '');
  const [bankName, setBankName] = useState(existingBank?.bankName ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const saveAndActivate = async () => {
    const trimmedUpi = upiId.trim().toLowerCase();
    const trimmedHolder = accountHolderName.trim();
    const cleanedAccount = accountNumber.replace(/\s+/g, '');
    const trimmedIfsc = ifsc.trim().toUpperCase();
    const trimmedBank = bankName.trim();

    if (trimmedUpi && !UPI_PATTERN.test(trimmedUpi)) {
      setError('Enter a valid UPI ID (for example, name@okaxis).');
      return;
    }

    const bankModified =
      Boolean(cleanedAccount) ||
      trimmedHolder !== (existingBank?.accountHolderName ?? '') ||
      trimmedIfsc !== (existingBank?.ifsc ?? '') ||
      trimmedBank !== (existingBank?.bankName ?? '');

    const hasAnyNewBankField =
      Boolean(trimmedHolder) ||
      Boolean(cleanedAccount) ||
      Boolean(trimmedIfsc) ||
      Boolean(trimmedBank);

    let bankPayload:
      | {
          accountHolderName: string;
          accountNumber: string;
          ifsc: string;
          bankName?: string | null;
        }
      | null
      | undefined;

    if (bankModified) {
      if (!hasAnyNewBankField) {
        bankPayload = null;
      } else {
        if (trimmedHolder.length < 2) {
          setError('Enter the bank account holder name.');
          return;
        }
        if (!ACCOUNT_NUMBER_PATTERN.test(cleanedAccount)) {
          setError('Enter a valid bank account number (9 to 18 digits).');
          return;
        }
        if (!IFSC_PATTERN.test(trimmedIfsc)) {
          setError('Enter a valid 11-character IFSC code (e.g. HDFC0001234).');
          return;
        }
        bankPayload = {
          accountHolderName: trimmedHolder,
          accountNumber: cleanedAccount,
          ifsc: trimmedIfsc,
          bankName: trimmedBank || null,
        };
      }
    }

    const willHaveBank =
      bankPayload !== undefined ? bankPayload !== null : Boolean(existingBank);
    if (!trimmedUpi && !willHaveBank) {
      setError('Add a UPI ID or bank account details to receive payouts.');
      return;
    }

    setBusy(true);
    setError(undefined);
    try {
      await updateCreator({
        isActive: true,
        upiId: trimmedUpi ? trimmedUpi : existingUpi ? null : undefined,
        ...(bankPayload !== undefined ? { bankDetails: bankPayload } : {}),
      });
      navigation.goBack();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Could not save your payout details.',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}>
      <KeyboardAvoidingView
        style={styles.screen}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled">
          <View style={styles.headerRow}>
            <PrimaryButton
              variant="ghost"
              label="Back"
              onPress={navigation.goBack}
            />
          </View>

          <Text style={styles.title}>Payout details</Text>
          <Text style={styles.lead}>
            Add your UPI ID or bank account so Vibelo can send your creator
            earnings.
          </Text>

          {error ? (
            <StickerCard fill="accent">
              <Text accessibilityRole="alert" style={styles.errorText}>
                {error}
              </Text>
            </StickerCard>
          ) : null}

          <StickerCard fill="lime" style={styles.card}>
            <Text style={styles.sectionTitle}>UPI ID</Text>
            <Text style={styles.fieldHint}>
              Instant payouts to any Indian UPI app (GPay, PhonePe, Paytm).
            </Text>
            <TextInput
              style={styles.input}
              value={upiId}
              onChangeText={setUpiId}
              placeholder="yourname@okaxis"
              placeholderTextColor={colors.muted}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              maxLength={100}
            />
          </StickerCard>

          <StickerCard style={styles.card}>
            <Text style={styles.sectionTitle}>Bank account (optional if UPI set)</Text>
            {existingBank ? (
              <Text style={styles.fieldHint}>
                Saved account: {existingBank.accountNumberMasked} (
                {existingBank.ifsc})
              </Text>
            ) : null}

            <Text style={styles.fieldLabel}>Account holder name</Text>
            <TextInput
              style={styles.input}
              value={accountHolderName}
              onChangeText={setAccountHolderName}
              placeholder="Full name on bank account"
              placeholderTextColor={colors.muted}
              autoCapitalize="words"
              maxLength={100}
            />

            <Text style={styles.fieldLabel}>Account number</Text>
            <TextInput
              style={styles.input}
              value={accountNumber}
              onChangeText={setAccountNumber}
              placeholder={
                existingBank
                  ? `Re-enter to update (${existingBank.accountNumberMasked})`
                  : '9 to 18 digit account number'
              }
              placeholderTextColor={colors.muted}
              keyboardType="number-pad"
              maxLength={18}
            />

            <Text style={styles.fieldLabel}>IFSC code</Text>
            <TextInput
              style={styles.input}
              value={ifsc}
              onChangeText={text => setIfsc(text.toUpperCase())}
              placeholder="HDFC0001234"
              placeholderTextColor={colors.muted}
              autoCapitalize="characters"
              autoCorrect={false}
              maxLength={11}
            />

            <Text style={styles.fieldLabel}>Bank name (optional)</Text>
            <TextInput
              style={styles.input}
              value={bankName}
              onChangeText={setBankName}
              placeholder="HDFC Bank"
              placeholderTextColor={colors.muted}
              autoCapitalize="words"
              maxLength={100}
            />
          </StickerCard>

          <PrimaryButton
            label={
              profile?.creatorActive
                ? 'Save payout details'
                : 'Save & activate creator account'
            }
            loading={busy}
            onPress={() => {
              void saveAndActivate();
            }}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  scroll: {
    padding: space.lg,
    gap: space.md,
    paddingBottom: space.xl,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontFamily: type.display,
    fontSize: 28,
    color: colors.ink,
  },
  lead: {
    fontFamily: type.body,
    fontSize: 15,
    lineHeight: 22,
    color: colors.ink2,
  },
  card: {
    gap: space.sm,
  },
  sectionTitle: {
    fontFamily: type.display,
    fontSize: 18,
    color: colors.ink,
  },
  fieldHint: {
    fontFamily: type.body,
    fontSize: 13,
    lineHeight: 19,
    color: colors.muted,
  },
  fieldLabel: {
    fontFamily: type.body,
    fontSize: 14,
    fontWeight: '700',
    color: colors.muted,
    marginTop: space.xs,
  },
  input: {
    fontFamily: type.body,
    fontSize: 16,
    color: colors.ink,
    backgroundColor: colors.paper3,
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: radii.card,
    paddingHorizontal: space.md,
    paddingVertical: space.sm + 2,
  },
  errorText: {
    fontFamily: type.body,
    fontSize: 15,
    fontWeight: '700',
    color: colors.accentInk,
  },
});
