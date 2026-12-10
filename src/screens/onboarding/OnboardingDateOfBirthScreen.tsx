import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {
  OnboardingFooter,
  OnboardingStepHeader,
} from '../../components/OnboardingChrome';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { useOnboardingStep } from '../../hooks/useOnboardingStep';
import { useOnboarding } from '../../context/OnboardingContext';
import type { OnboardingStackParamList } from '../../navigation/onboardingTypes';
import { colors, radii, space, typography } from '../../theme/tokens';
import { ageFromIsoDate } from '../../utils/age';
import { isIsoDate } from '../../utils/profileMedia';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'DateOfBirth'>;

type DateTimePickerComponent = React.ComponentType<{
  value: Date;
  mode: 'date';
  display?: 'default' | 'spinner';
  maximumDate?: Date;
  onChange: (event: unknown, date?: Date) => void;
}>;

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function pad2(n: number) {
  return n < 10 ? `0${n}` : String(n);
}

export function OnboardingDateOfBirthScreen({ navigation }: Props) {
  const { draft, patchDraft } = useOnboarding();
  const { advance, saving } = useOnboardingStep(navigation);
  const [showPicker, setShowPicker] = useState(false);
  const [DateTimePicker, setDateTimePicker] =
    useState<DateTimePickerComponent | null>(null);

  useEffect(() => {
    let active = true;
    import('@react-native-community/datetimepicker')
      .then(mod => {
        if (active) setDateTimePicker(() => mod.default as DateTimePickerComponent);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const currentIso = isIsoDate(draft.dateOfBirth)
    ? draft.dateOfBirth
    : '1999-08-14';
  const [yearStr, monthStr, dayStr] = currentIso.split('-');
  const monthLabel = MONTHS[Math.max(0, Number(monthStr) - 1)] ?? 'Aug';
  const age = ageFromIsoDate(currentIso);
  const isAdult = age !== null && age >= 18;

  const pickerValue = new Date(`${currentIso}T12:00:00`);

  const onDateChange = (_event: unknown, date?: Date) => {
    if (Platform.OS === 'android') {
      setShowPicker(false);
    }
    if (date) {
      const iso = `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(
        date.getDate(),
      )}`;
      patchDraft({ dateOfBirth: iso });
    }
  };

  return (
    <ScreenSafeArea edges={['top', 'left', 'right']} style={styles.screen}>
      <OnboardingStepHeader
        step={2}
        total={5}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.headingBlock}>
          <Text style={[typography.headlineLg, styles.headline]}>
            When&apos;s your birthday?
          </Text>
          <Text style={[typography.bodyMd, styles.supporting]}>
            Vibelo is exclusively for adults aged 18 and above. Your date of
            birth stays private.
          </Text>
        </View>

        <View style={styles.card}>
          <View style={styles.pickerGrid}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Day ${dayStr}, tap to change`}
              onPress={() => setShowPicker(true)}
              style={styles.fieldCol}>
              <Text style={[typography.labelSm, styles.fieldLabel]}>Day</Text>
              <View style={styles.fieldBox}>
                <Text style={[typography.labelLg, styles.fieldValue]}>
                  {dayStr}
                </Text>
              </View>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Month ${monthLabel}, tap to change`}
              onPress={() => setShowPicker(true)}
              style={styles.fieldCol}>
              <Text style={[typography.labelSm, styles.fieldLabel]}>Month</Text>
              <View style={styles.fieldBox}>
                <Text style={[typography.labelLg, styles.fieldValue]}>
                  {monthLabel}
                </Text>
              </View>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Year ${yearStr}, tap to change`}
              onPress={() => setShowPicker(true)}
              style={styles.fieldCol}>
              <Text style={[typography.labelSm, styles.fieldLabel]}>Year</Text>
              <View style={styles.fieldBox}>
                <Text style={[typography.labelLg, styles.fieldValue]}>
                  {yearStr}
                </Text>
              </View>
            </Pressable>
          </View>

          {showPicker && DateTimePicker ? (
            <DateTimePicker
              value={pickerValue}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              maximumDate={new Date()}
              onChange={onDateChange}
            />
          ) : null}

          <View style={styles.ageRow}>
            <Text style={[typography.bodyMd, styles.supporting]}>Your age</Text>
            <View style={[styles.agePill, !isAdult && styles.agePillWarn]}>
              <MaterialIcons
                name="cake"
                size={16}
                color={isAdult ? colors.primaryDark : colors.error}
              />
              <Text style={[typography.labelMd, styles.ageText]}>
                {age ?? '--'} years old
              </Text>
            </View>
          </View>
        </View>

        {!isAdult ? (
          <View accessibilityRole="alert" style={styles.restrictionCard}>
            <MaterialIcons name="info-outline" size={20} color={colors.error} />
            <Text style={[typography.bodyMd, styles.restrictionText]}>
              Vibelo is only available to adults 18 years and older. Please
              confirm your birth date to continue.
            </Text>
          </View>
        ) : null}

        <View style={styles.privacyNote}>
          <MaterialIcons
            name="verified-user"
            size={18}
            color={colors.onSurfaceVariant}
          />
          <Text style={[typography.bodySm, styles.privacyCopy]}>
            Only your age is shown on your profile. Your birthday is used solely
            to confirm 18+ eligibility.
          </Text>
        </View>
      </ScrollView>

      <OnboardingFooter
        loading={saving}
        disabled={!isAdult}
        onPress={() => void advance('Name', { dateOfBirth: currentIso })}
      />
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surface,
  },
  content: {
    paddingHorizontal: space.pageMargin,
    paddingTop: space.lg,
    paddingBottom: space.xl,
    gap: space.lg,
  },
  headingBlock: {
    gap: space.sm,
  },
  headline: {
    color: colors.onSurface,
  },
  supporting: {
    color: colors.onSurfaceVariant,
  },
  card: {
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
    gap: space.md,
  },
  pickerGrid: {
    flexDirection: 'row',
    gap: space.sm,
  },
  fieldCol: {
    flex: 1,
    gap: 6,
  },
  fieldLabel: {
    color: colors.onSurfaceVariant,
  },
  fieldBox: {
    minHeight: 48,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.sm,
  },
  fieldValue: {
    color: colors.onSurface,
    fontVariant: ['tabular-nums'],
  },
  ageRow: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  agePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: space.xs,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
  },
  agePillWarn: {
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.error,
  },
  ageText: {
    color: colors.onPrimaryLight,
    fontVariant: ['tabular-nums'],
  },
  restrictionCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.sm,
    padding: space.md,
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.error,
  },
  restrictionText: {
    flex: 1,
    color: colors.onError,
  },
  privacyNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingHorizontal: space.xs,
  },
  privacyCopy: {
    flex: 1,
    color: colors.onSurfaceVariant,
  },
});
