import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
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
import { pickProfilePhoto, takeProfilePhoto } from '../../utils/profileMedia';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'ProfilePicture'>;

export function OnboardingProfilePictureScreen({ navigation }: Props) {
  const { draft, patchDraft } = useOnboarding();
  const { advance, saving } = useOnboardingStep(navigation);

  const choosePhoto = async (pick: () => Promise<string | undefined>) => {
    try {
      const uri = await pick();
      if (uri) patchDraft({ avatarUri: uri });
    } catch (error) {
      Alert.alert('Could not add your photo', error instanceof Error ? error.message : 'Try again shortly.');
    }
  };

  return (
    <ScreenSafeArea edges={['top', 'left', 'right']} style={styles.screen}>
      <OnboardingStepHeader
        step={4}
        total={5}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.headingBlock}>
          <Text style={[typography.headlineLg, styles.headline]}>
            Let&apos;s put a face to your name.
          </Text>
          <Text style={[typography.bodyMd, styles.supporting]}>
            Add a warm, clear photo so creators know who they are chatting with.
          </Text>
        </View>

        <View style={styles.previewArea}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              draft.avatarUri ? 'Change profile photo' : 'Add profile photo'
            }
            onPress={() => {
              void choosePhoto(pickProfilePhoto);
            }}
            style={[
              styles.avatarCircle,
              draft.avatarUri ? styles.avatarSolid : styles.avatarDashed,
            ]}>
            {draft.avatarUri ? (
              <Image
                source={{ uri: draft.avatarUri }}
                style={styles.avatarImage}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.placeholder}>
                <MaterialIcons
                  name="add-a-photo"
                  size={40}
                  color={colors.onSurfaceVariant}
                />
                <Text style={[typography.labelMd, styles.placeholderText]}>
                  Add photo
                </Text>
              </View>
            )}
          </Pressable>

          {draft.avatarUri ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Change photo"
              onPress={() => patchDraft({ avatarUri: undefined })}
              style={({ pressed }) => [
                styles.changeBtn,
                pressed && styles.changeBtnPressed,
              ]}>
              <MaterialIcons
                name="refresh"
                size={18}
                color={colors.onSurfaceSecondary}
              />
              <Text style={[typography.labelMd, styles.changeBtnText]}>
                Change photo
              </Text>
            </Pressable>
          ) : null}
        </View>

        <View style={styles.actionsGrid}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Take a photo"
            onPress={() => {
              void choosePhoto(takeProfilePhoto);
            }}
            style={({ pressed }) => [
              styles.pickerCard,
              pressed && styles.pickerCardPressed,
            ]}>
            <MaterialIcons
              name="photo-camera"
              size={24}
              color={colors.onSurface}
            />
            <Text style={[typography.labelMd, styles.pickerLabel]}>
              Take a photo
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Upload from gallery"
            onPress={() => {
              void choosePhoto(pickProfilePhoto);
            }}
            style={({ pressed }) => [
              styles.pickerCard,
              pressed && styles.pickerCardPressed,
            ]}>
            <MaterialIcons
              name="photo-library"
              size={24}
              color={colors.onSurface}
            />
            <Text style={[typography.labelMd, styles.pickerLabel]}>
              Upload from gallery
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      <OnboardingFooter loading={saving} onPress={() => void advance('Languages', { avatarUri: draft.avatarUri })} />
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
  previewArea: {
    alignItems: 'center',
    gap: space.md,
    paddingVertical: space.md,
  },
  avatarCircle: {
    width: 176,
    height: 176,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarDashed: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.border,
  },
  avatarSolid: {
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    alignItems: 'center',
    gap: 6,
  },
  placeholderText: {
    color: colors.onSurfaceVariant,
  },
  changeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSecondary,
  },
  changeBtnPressed: {
    backgroundColor: colors.primaryLight,
  },
  changeBtnText: {
    color: colors.onSurfaceSecondary,
  },
  actionsGrid: {
    flexDirection: 'row',
    gap: space.sm,
  },
  pickerCard: {
    flex: 1,
    minHeight: 84,
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
  },
  pickerCardPressed: {
    backgroundColor: colors.primaryLight,
  },
  pickerLabel: {
    color: colors.onSurface,
    textAlign: 'center',
  },
});
