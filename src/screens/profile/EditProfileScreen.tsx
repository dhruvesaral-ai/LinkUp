import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  Alert,
  Image,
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
import { ChangeProfilePhotoSheet } from '../../components/profile/ChangeProfilePhotoSheet';
import { UnsavedChangesSheet } from '../../components/profile/UnsavedChangesSheet';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { SoftButton } from '../../components/SoftButton';
import { useProfileSettings } from '../../context/ProfileSettingsContext';
import { useToast } from '../../context/ToastContext';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';
import type { Gender } from '../../types';
import {
  formatDisplayDate,
  pickProfilePhoto,
  takeProfilePhoto,
} from '../../utils/profileMedia';

type Props = NativeStackScreenProps<RootStackParamList, 'EditProfile'>;

const GENDER_OPTIONS: { key: Gender; label: string }[] = [
  { key: 'man', label: 'Man' },
  { key: 'woman', label: 'Woman' },
  { key: 'non-binary', label: 'Non-binary' },
];

/** Clean profile editing screen with support-assisted DOB lock, photo crop flow, and unsaved changes guard. */
export function EditProfileScreen({ navigation }: Props) {
  const {
    displayName: savedName,
    gender: savedGender,
    dateOfBirth,
    avatarUri,
    city,
    languages,
    shortBio: savedBio,
    updateProfileFields,
  } = useProfileSettings();
  const { showToast } = useToast();

  const [saving, setSaving] = useState(false);
  const [name, setName] = useState(savedName);
  const [gender, setGender] = useState<Gender>(savedGender);
  const [bio, setBio] = useState(savedBio);
  const [photoSheetOpen, setPhotoSheetOpen] = useState(false);
  const [unsavedSheetOpen, setUnsavedSheetOpen] = useState(false);

  const isDirty =
    name.trim() !== savedName.trim() ||
    gender !== savedGender ||
    bio.trim() !== savedBio.trim();

  const handleBack = () => {
    if (isDirty) {
      setUnsavedSheetOpen(true);
      return;
    }
    navigation.goBack();
  };

  const handleSave = async () => {
    if (saving) return;
    if (!name.trim()) {
      Alert.alert('Name required', 'Please enter your full name.');
      return;
    }
    setSaving(true);
    try {
      await updateProfileFields({ displayName: name.trim(), gender, shortBio: bio.trim() });
      showToast({ variant: 'profile_updated' });
      navigation.goBack();
    } catch (error) {
      Alert.alert('Could not save your profile', error instanceof Error ? error.message : 'Try again shortly.');
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoPick = async (source: 'camera' | 'gallery') => {
    setPhotoSheetOpen(false);
    const uri =
      source === 'camera' ? await takeProfilePhoto() : await pickProfilePhoto();
    if (uri) {
      navigation.navigate('PhotoCropPreview', { photoUri: uri });
    }
  };

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}>
      <View style={styles.header}>
        <IconCircleButton
          icon="arrow-left"
          accessibilityLabel="Back to Profile"
          onPress={handleBack}
        />
        <Text style={[typography.headlineMd, styles.headerTitle]}>
          Edit profile
        </Text>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          {/* Editable Photo */}
          <View style={styles.photoSection}>
            {avatarUri ? (
              <Image
                source={{ uri: avatarUri }}
                style={styles.avatar}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <MaterialIcons
                  name="person"
                  size={44}
                  color={colors.onSurfaceVariant}
                />
              </View>
            )}

            <Pressable
              accessibilityRole="button"
              onPress={() => setPhotoSheetOpen(true)}
              style={({ pressed }) => [
                styles.changePhotoBtn,
                pressed && styles.changePhotoBtnPressed,
              ]}>
              <MaterialIcons
                name="photo-camera"
                size={18}
                color={colors.onSurface}
              />
              <Text style={[typography.labelMd, styles.changePhotoText]}>
                Change Photo
              </Text>
            </Pressable>
          </View>

          {/* Full Name */}
          <View style={styles.field}>
            <Text style={[typography.labelMd, styles.fieldLabel]}>
              Full name
            </Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Your full name"
              placeholderTextColor={colors.muted}
              style={styles.input}
            />
          </View>

          {/* Gender */}
          <View style={styles.field}>
            <Text style={[typography.labelMd, styles.fieldLabel]}>Gender</Text>
            <View style={styles.genderRow}>
              {GENDER_OPTIONS.map(opt => {
                const active = gender === opt.key;
                return (
                  <Pressable
                    key={opt.key}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: active }}
                    onPress={() => setGender(opt.key)}
                    style={[
                      styles.genderChip,
                      active ? styles.genderChipActive : styles.genderChipIdle,
                    ]}>
                    <Text
                      style={[
                        typography.labelMd,
                        active
                          ? styles.genderTextActive
                          : styles.genderTextIdle,
                      ]}>
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Date of Birth (Support-assisted) */}
          <View style={styles.field}>
            <View style={styles.dobHeader}>
              <Text style={[typography.labelMd, styles.fieldLabel]}>
                Date of birth
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => navigation.navigate('PaymentSupport')}>
                <Text style={[typography.labelSm, styles.requestUpdateLink]}>
                  Request update
                </Text>
              </Pressable>
            </View>
            <View style={styles.lockedField}>
              <Text style={[typography.bodyMd, styles.lockedValue]}>
                {formatDisplayDate(dateOfBirth) || dateOfBirth}
              </Text>
              <MaterialIcons
                name="lock"
                size={18}
                color={colors.onSurfaceSecondary}
              />
            </View>
          </View>

          {/* City */}
          <View style={styles.field}>
            <Text style={[typography.labelMd, styles.fieldLabel]}>City</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.navigate('LocationPreferences')}
              style={({ pressed }) => [
                styles.navRow,
                pressed && styles.navRowPressed,
              ]}>
              <Text style={[typography.bodyMd, styles.navValue]}>{city}</Text>
              <MaterialIcons
                name="chevron-right"
                size={20}
                color={colors.onSurfaceVariant}
              />
            </Pressable>
          </View>

          {/* Languages */}
          <View style={styles.field}>
            <Text style={[typography.labelMd, styles.fieldLabel]}>
              Languages
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.navigate('LanguagePreferencesProfile')}
              style={({ pressed }) => [
                styles.navRow,
                pressed && styles.navRowPressed,
              ]}>
              <Text numberOfLines={1} style={[typography.bodyMd, styles.navValue]}>
                {languages.join(', ')}
              </Text>
              <MaterialIcons
                name="chevron-right"
                size={20}
                color={colors.onSurfaceVariant}
              />
            </Pressable>
          </View>

          {/* Short Bio */}
          <View style={styles.field}>
            <Text style={[typography.labelMd, styles.fieldLabel]}>
              Short bio (optional)
            </Text>
            <TextInput
              value={bio}
              onChangeText={setBio}
              placeholder="Tell people a bit about yourself..."
              placeholderTextColor={colors.muted}
              multiline
              numberOfLines={3}
              maxLength={220}
              style={[styles.input, styles.bioInput]}
            />
          </View>

          <View style={styles.saveWrap}>
            <SoftButton
              label="Save Changes"
              variant="primary"
              loading={saving}
              onPress={handleSave}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <ChangeProfilePhotoSheet
        visible={photoSheetOpen}
        hasPhoto={Boolean(avatarUri)}
        onTakePhoto={() => {
          handlePhotoPick('camera').catch(() => {});
        }}
        onChooseGallery={() => {
          handlePhotoPick('gallery').catch(() => {});
        }}
        onRemovePhoto={() => {
          setPhotoSheetOpen(false);
          updateProfileFields({ avatarUri: null }).catch(error => {
            Alert.alert('Could not remove your photo', error instanceof Error ? error.message : 'Try again shortly.');
          });
        }}
        onCancel={() => setPhotoSheetOpen(false)}
      />

      <UnsavedChangesSheet
        visible={unsavedSheetOpen}
        onKeepEditing={() => setUnsavedSheetOpen(false)}
        onDiscard={() => {
          setUnsavedSheetOpen(false);
          navigation.goBack();
        }}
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
    gap: 18,
  },
  photoSection: {
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceSecondary,
  },
  avatarPlaceholder: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  changePhotoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  changePhotoBtnPressed: {
    backgroundColor: colors.surfaceSecondary,
  },
  changePhotoText: {
    color: colors.onSurface,
  },
  field: {
    gap: 6,
  },
  fieldLabel: {
    color: colors.onSurface,
  },
  input: {
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: space.md,
    paddingVertical: 12,
    color: colors.onSurface,
    ...typography.bodyMd,
  },
  bioInput: {
    minHeight: 88,
    textAlignVertical: 'top',
  },
  genderRow: {
    flexDirection: 'row',
    gap: 8,
  },
  genderChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  genderChipActive: {
    backgroundColor: colors.primary,
  },
  genderChipIdle: {
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  genderTextActive: {
    color: colors.onPrimary,
  },
  genderTextIdle: {
    color: colors.onSurface,
  },
  dobHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  requestUpdateLink: {
    color: colors.onSurfaceVariant,
    textDecorationLine: 'underline',
  },
  lockedField: {
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceSecondary,
    paddingHorizontal: space.md,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  lockedValue: {
    color: colors.onSurfaceSecondary,
    fontVariant: ['tabular-nums'],
  },
  navRow: {
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: space.md,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  navRowPressed: {
    backgroundColor: colors.surfaceSecondary,
  },
  navValue: {
    color: colors.onSurface,
    flex: 1,
  },
  saveWrap: {
    paddingTop: space.xs,
  },
});
