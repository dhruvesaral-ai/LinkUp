import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { IconCircleButton } from '../../components/IconCircleButton';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { SoftButton } from '../../components/SoftButton';
import {
  ALL_PROFILE_LANGUAGES,
  useProfileSettings,
} from '../../context/ProfileSettingsContext';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'LanguagePreferencesProfile'
>;

/** Multi-select spoken language preferences screen personalizing creator recommendations. */
export function LanguagePreferencesProfileScreen({ navigation }: Props) {
  const { languages, updateProfileFields } = useProfileSettings();
  const [selected, setSelected] = useState<string[]>(languages);

  const toggleLanguage = (lang: string) => {
    setSelected(prev =>
      prev.includes(lang) ? prev.filter(item => item !== lang) : [...prev, lang],
    );
  };

  const [saving, setSaving] = useState(false);
  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await updateProfileFields({ languages: selected.length > 0 ? selected : ['English'] });
      navigation.goBack();
    } catch (error) {
      Alert.alert('Could not save your languages', error instanceof Error ? error.message : 'Try again shortly.');
    } finally {
      setSaving(false);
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
          onPress={() => navigation.goBack()}
        />
        <Text style={[typography.headlineMd, styles.headerTitle]}>
          Languages
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.copy}>
          <Text style={[typography.headlineLg, styles.headline]}>
            Speak your language.
          </Text>
          <Text style={[typography.bodyMd, styles.supporting]}>
            Your language preferences help personalize creator recommendations.
          </Text>
        </View>

        <View style={styles.chipsWrap}>
          {ALL_PROFILE_LANGUAGES.map(lang => {
            const active = selected.includes(lang);
            return (
              <Pressable
                key={lang}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: active }}
                onPress={() => toggleLanguage(lang)}
                style={[
                  styles.chip,
                  active ? styles.chipActive : styles.chipIdle,
                ]}>
                <Text
                  style={[
                    typography.labelMd,
                    active ? styles.chipTextActive : styles.chipTextIdle,
                  ]}>
                  {lang}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <SoftButton
          label="Save Preferences"
          variant="primary"
          loading={saving} onPress={handleSave}
        />
      </View>
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surface,
    justifyContent: 'space-between',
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
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  chip: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: radii.pill,
  },
  chipActive: {
    backgroundColor: colors.primary,
  },
  chipIdle: {
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipTextActive: {
    color: colors.onPrimary,
  },
  chipTextIdle: {
    color: colors.onSurface,
  },
  footer: {
    paddingHorizontal: space.pageMargin,
    paddingTop: space.md,
    paddingBottom: space.xl,
  },
});
