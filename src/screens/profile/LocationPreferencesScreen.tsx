import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import {
  Alert,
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
import { SoftButton } from '../../components/SoftButton';
import {
  POPULAR_CITIES,
  useProfileSettings,
} from '../../context/ProfileSettingsContext';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';
import type { UserLocation } from '../../types';
import { getCurrentCoords, locationErrorMessage, requestLocationWhenInUse } from '../../utils/location';

type Props = NativeStackScreenProps<RootStackParamList, 'LocationPreferences'>;

/** City preference screen supporting manual selection and optional location detection without exposing coordinates. */
export function LocationPreferencesScreen({ navigation }: Props) {
  const { city, updateProfileFields } = useProfileSettings();
  const [selectedCity, setSelectedCity] = useState(city);
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState<UserLocation>();
  const [locating, setLocating] = useState(false);

  const detectLocation = async () => {
    setLocating(true);
    try {
      const permission = await requestLocationWhenInUse();
      if (permission.status !== 'granted') {
        Alert.alert('Location unavailable', 'Allow location access or choose a city below.');
        return;
      }
      const coords = await getCurrentCoords();
      setLocation({ ...coords, updatedAt: new Date().toISOString() });
    } catch (cause) {
      Alert.alert('Could not read your location', `${locationErrorMessage(cause)} You can also choose a city below.`);
    } finally {
      setLocating(false);
    }
  };

  const filteredCities = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return POPULAR_CITIES;
    return POPULAR_CITIES.filter(item => item.toLowerCase().includes(q));
  }, [query]);

  const [saving, setSaving] = useState(false);
  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await updateProfileFields({ city: selectedCity, location });
      navigation.goBack();
    } catch (error) {
      Alert.alert('Could not save your location', error instanceof Error ? error.message : 'Try again shortly.');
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
          accessibilityLabel="Back to Edit Profile"
          onPress={() => navigation.goBack()}
        />
        <Text style={[typography.headlineMd, styles.headerTitle]}>
          Location
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <View style={styles.selectedCard}>
          <View style={styles.pinCircle}>
            <MaterialIcons
              name="location-on"
              size={20}
              color={colors.onPrimary}
            />
          </View>
          <View style={styles.selectedCopy}>
            <Text style={[typography.labelSm, styles.selectedLabel]}>
              Selected city
            </Text>
            <Text style={[typography.titleMd, styles.selectedValue]}>
              {selectedCity || 'No city selected'}
            </Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          disabled={locating || saving}
          onPress={detectLocation}
          style={({ pressed }) => [
            styles.gpsBtn,
            pressed && styles.gpsBtnPressed,
          ]}>
          <MaterialIcons
            name="my-location"
            size={20}
            color={colors.onSurface}
          />
          <Text style={[typography.labelMd, styles.gpsText]}>
            {locating ? 'Finding location…' : location ? 'Current location detected' : 'Use Current Location'}
          </Text>
        </Pressable>

        <View style={styles.searchWrap}>
          <MaterialIcons
            name="search"
            size={20}
            color={colors.onSurfaceVariant}
          />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search city..."
            placeholderTextColor={colors.onSurfaceVariant}
            style={styles.searchInput}
          />
        </View>

        <View style={styles.section}>
          <Text style={[typography.labelMd, styles.sectionTitle]}>
            Popular cities
          </Text>
          <View style={styles.citiesCard}>
            {filteredCities.map((item, idx) => {
              const active = item === selectedCity;
              return (
                <React.Fragment key={item}>
                  {idx > 0 ? <View style={styles.divider} /> : null}
                  <Pressable
                    accessibilityRole="radio"
                    accessibilityState={{ checked: active }}
                    onPress={() => setSelectedCity(item)}
                    style={[styles.cityRow, active && styles.cityRowActive]}>
                    <Text
                      style={[
                        typography.labelMd,
                        active ? styles.cityTextActive : styles.cityTextIdle,
                      ]}>
                      {item}
                    </Text>
                    {active ? (
                      <MaterialIcons
                        name="check-circle"
                        size={20}
                        color={colors.onPrimaryLight}
                      />
                    ) : null}
                  </Pressable>
                </React.Fragment>
              );
            })}
          </View>
          <Text style={[typography.bodySm, styles.privacyNote]}>
            Only your city is shown. Your exact location is never shared
            publicly.
          </Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <SoftButton
          label="Save Location"
          variant="primary"
          loading={saving}
          disabled={locating}
          onPress={handleSave}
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
    paddingTop: space.md,
    paddingBottom: space.xl,
    gap: 18,
  },
  selectedCard: {
    borderRadius: radii.xl,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  pinCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedCopy: {
    flex: 1,
    gap: 2,
  },
  selectedLabel: {
    color: colors.onPrimaryLight,
  },
  selectedValue: {
    color: colors.onPrimaryLight,
  },
  gpsBtn: {
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: space.md,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  gpsBtnPressed: {
    backgroundColor: colors.surfaceSecondary,
  },
  gpsText: {
    color: colors.onSurface,
  },
  searchWrap: {
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    color: colors.onSurface,
    ...typography.bodyMd,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    color: colors.onSurfaceVariant,
  },
  citiesCard: {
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
  cityRow: {
    paddingHorizontal: space.md,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cityRowActive: {
    backgroundColor: colors.primaryLight,
  },
  cityTextActive: {
    color: colors.onPrimaryLight,
  },
  cityTextIdle: {
    color: colors.onSurface,
  },
  privacyNote: {
    color: colors.onSurfaceVariant,
  },
  footer: {
    paddingHorizontal: space.pageMargin,
    paddingTop: space.md,
    paddingBottom: space.xl,
  },
});
