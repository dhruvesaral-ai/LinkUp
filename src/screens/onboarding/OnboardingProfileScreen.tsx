import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { AvatarBubble } from '../../components/AvatarBubble';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { OnboardingChrome } from '../../components/OnboardingChrome';
import { PrimaryButton } from '../../components/PrimaryButton';
import { StickerCard } from '../../components/StickerCard';
import { useOnboarding } from '../../context/OnboardingContext';
import { useProfileContext } from '../../context/ProfileContext';
import { OnboardingStackParamList } from '../../navigation/onboardingTypes';
import { colors, radii, space, type } from '../../theme/tokens';
import { UserProfile } from '../../types';
import {
  formatDisplayDate,
  isIsoDate,
  maxTeenBirthDate,
  pickProfilePhoto,
} from '../../utils/profileMedia';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'Profile'>;

type DateTimePickerComponent = React.ComponentType<{
  value: Date;
  mode: 'date';
  display?: 'default' | 'spinner';
  maximumDate?: Date;
  onChange: (event: unknown, date?: Date) => void;
}>;

export function OnboardingProfileScreen({ navigation }: Props) {
  const { draft, patchDraft } = useOnboarding();
  const { saveProfile } = useProfileContext();

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [pickerAvailable, setPickerAvailable] = useState(false);
  const [DateTimePicker, setDateTimePicker] =
    useState<DateTimePickerComponent | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string>();

  useEffect(() => {
    if (!draft.gender || !draft.signedInWithGoogle) {
      navigation.replace('Welcome');
    }
  }, [draft.gender, draft.signedInWithGoogle, navigation]);

  useEffect(() => {
    let active = true;
    import('@react-native-community/datetimepicker')
      .then(mod => {
        if (active) {
          setDateTimePicker(() => mod.default as DateTimePickerComponent);
          setPickerAvailable(true);
        }
      })
      .catch(() => {
        if (active) {
          setPickerAvailable(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const nicknameOk = draft.displayName.trim().length >= 2;
  const dobOk = isIsoDate(draft.dateOfBirth);
  const canFinish = nicknameOk && dobOk && !!draft.gender;

  const onPickPhoto = async () => {
    const uri = await pickProfilePhoto();
    if (uri) {
      patchDraft({ avatarUri: uri });
    }
  };

  const onBirthDateChange = (_event: unknown, date?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    if (date) {
      patchDraft({ dateOfBirth: date.toISOString().slice(0, 10) });
    }
  };

  const finish = async () => {
    if (!draft.gender || !canFinish) {
      return;
    }
    setSaving(true);
    setSaveError(undefined);
    try {
      const profile: UserProfile = {
        displayName: draft.displayName.trim(),
        vibe: 'open to talk nearby',
        gender: draft.gender,
        dateOfBirth: draft.dateOfBirth,
        avatarUri: draft.avatarUri,
        location: draft.location,
        createdAt: new Date().toISOString(),
      };
      await saveProfile(profile);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Could not save your profile.');
    } finally {
      setSaving(false);
    }
  };

  const pickerValue = draft.dateOfBirth
    ? new Date(`${draft.dateOfBirth}T12:00:00`)
    : new Date(2000, 0, 1);

  return (
    <ScreenSafeArea edges={['top', 'bottom', 'left', 'right']} style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.screen}>
      <OnboardingChrome step={4} total={4} />
      {saveError ? <Text accessibilityRole="alert">{saveError}</Text> : null}

      <View style={styles.copy}>
        <Text style={styles.headline}>Your sticker</Text>
        <Text style={styles.lead}>Nickname, birthday, and a face for the radar.</Text>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Profile photo"
        onPress={onPickPhoto}
        style={({ pressed }) => [styles.photoHit, pressed && styles.photoPressed]}>
        {draft.avatarUri ? (
          <Image source={{ uri: draft.avatarUri }} style={styles.photo} />
        ) : (
          <AvatarBubble name={draft.displayName || '?'} size={112} />
        )}
        <Text style={styles.photoHint}>add photo</Text>
      </Pressable>

      <StickerCard fill="paper" style={styles.form}>
        <Text style={styles.fieldLabel}>nickname</Text>
        <TextInput
          accessibilityLabel="Nickname"
          placeholder="what people call you"
          placeholderTextColor={colors.muted}
          style={styles.input}
          value={draft.displayName}
          onChangeText={text => patchDraft({ displayName: text })}
          maxLength={24}
          autoCapitalize="words"
        />

        <Text style={styles.fieldLabel}>date of birth</Text>
        {pickerAvailable && DateTimePicker ? (
          <>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Date of birth"
              onPress={() => setShowDatePicker(true)}
              style={styles.dateHit}>
              <Text style={[styles.dateText, !dobOk && styles.datePlaceholder]}>
                {dobOk
                  ? formatDisplayDate(draft.dateOfBirth)
                  : 'pick your birthday'}
              </Text>
            </Pressable>
            {showDatePicker ? (
              <DateTimePicker
                value={pickerValue > maxTeenBirthDate() ? maxTeenBirthDate() : pickerValue}
                mode="date"
                display="default"
                maximumDate={maxTeenBirthDate()}
                onChange={onBirthDateChange}
              />
            ) : null}
          </>
        ) : (
          <TextInput
            accessibilityLabel="Date of birth"
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.muted}
            style={styles.input}
            value={draft.dateOfBirth}
            onChangeText={text => patchDraft({ dateOfBirth: text.trim() })}
            keyboardType="numbers-and-punctuation"
            maxLength={10}
          />
        )}
      </StickerCard>

      <PrimaryButton
        label="Go live on radar"
        disabled={!canFinish}
        loading={saving}
        onPress={finish}
      />
      </KeyboardAvoidingView>
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  safe: {
    backgroundColor: colors.paper,
  },
  screen: {
    flex: 1,
    paddingHorizontal: space.lg,
    paddingVertical: space.lg,
    gap: space.md,
  },
  copy: {
    gap: space.xs,
  },
  headline: {
    fontFamily: type.display,
    fontSize: 32,
    color: colors.ink,
  },
  lead: {
    fontFamily: type.body,
    fontSize: 16,
    lineHeight: 22,
    color: colors.ink2,
  },
  photoHit: {
    alignSelf: 'center',
    alignItems: 'center',
    gap: space.sm,
    minHeight: 44,
  },
  photoPressed: {
    opacity: 0.88,
  },
  photo: {
    width: 112,
    height: 112,
    borderRadius: radii.photo,
    borderWidth: 5,
    borderColor: colors.white,
  },
  photoHint: {
    fontFamily: type.body,
    fontSize: 14,
    color: colors.muted,
  },
  form: {
    gap: space.xs,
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
    marginBottom: space.sm,
  },
  dateHit: {
    backgroundColor: colors.paper3,
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: radii.card,
    paddingHorizontal: space.md,
    paddingVertical: space.sm + 4,
    marginBottom: space.sm,
    minHeight: 48,
    justifyContent: 'center',
  },
  dateText: {
    fontFamily: type.body,
    fontSize: 16,
    color: colors.ink,
  },
  datePlaceholder: {
    color: colors.muted,
  },
});
