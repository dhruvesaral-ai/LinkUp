import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { IconCircleButton } from '../../components/IconCircleButton';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { SoftButton } from '../../components/SoftButton';
import { useProfileSettings } from '../../context/ProfileSettingsContext';
import type { RootStackParamList } from '../../navigation/types';
import { colors, space, typography } from '../../theme/tokens';
import { pickProfilePhoto } from '../../utils/profileMedia';

type Props = NativeStackScreenProps<RootStackParamList, 'PhotoCropPreview'>;

/** Circular crop and preview step before applying an updated profile photograph. */
export function PhotoCropPreviewScreen({ navigation, route }: Props) {
  const { updateProfileFields } = useProfileSettings();
  const [photoUri, setPhotoUri] = useState(route.params.photoUri);

  const retakeOrPick = async () => {
    const next = await pickProfilePhoto();
    if (next) setPhotoUri(next);
  };

  const [saving, setSaving] = useState(false);
  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await updateProfileFields({ avatarUri: photoUri });
      navigation.goBack();
    } catch (error) {
      Alert.alert('Could not save your photo', error instanceof Error ? error.message : 'Try again shortly.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <IconCircleButton
            icon="arrow-left"
            accessibilityLabel="Back"
            onPress={() => navigation.goBack()}
          />
          <Text style={[typography.titleLg, styles.title]}>
            Crop &amp; preview
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => {
            retakeOrPick().catch(() => {});
          }}>
          <Text style={[typography.labelMd, styles.retakeText]}>Retake</Text>
        </Pressable>
      </View>

      <View style={styles.center}>
        <View style={styles.cropCircle}>
          <Image
            source={{ uri: photoUri }}
            style={styles.previewImg}
            resizeMode="cover"
          />
        </View>
        <Text style={[typography.bodySm, styles.hint]}>
          Drag or pinch to center your face
        </Text>
      </View>

      <View style={styles.footer}>
        <SoftButton label="Save Photo" variant="primary" loading={saving} onPress={handleSave} />
      </View>
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surface,
    paddingHorizontal: space.pageMargin,
    paddingTop: space.md,
    paddingBottom: space.xl,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  title: {
    color: colors.onSurface,
  },
  retakeText: {
    color: colors.onSurfaceVariant,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  cropCircle: {
    width: 256,
    height: 256,
    borderRadius: 128,
    borderWidth: 4,
    borderColor: colors.primary,
    overflow: 'hidden',
    backgroundColor: colors.surfaceSecondary,
  },
  previewImg: {
    width: '100%',
    height: '100%',
  },
  hint: {
    color: colors.onSurfaceVariant,
  },
  footer: {
    paddingTop: space.md,
  },
});
