import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { BottomSheetModal } from '../BottomSheetModal';
import { SoftButton } from '../SoftButton';
import { colors, radii, space, typography } from '../../theme/tokens';

export type AudioRoute = 'earpiece' | 'speaker' | 'bluetooth';

type Props = {
  visible: boolean;
  selected: AudioRoute;
  onSelect: (route: AudioRoute) => void;
  onDone: () => void;
};

const OPTIONS: { value: AudioRoute; label: string; icon: string }[] = [
  { value: 'earpiece', label: 'Phone earpiece', icon: 'phone-in-talk' },
  { value: 'speaker', label: 'Speaker', icon: 'volume-up' },
  { value: 'bluetooth', label: 'Bluetooth device', icon: 'bluetooth-audio' },
];

export function AudioOutputSheet({
  visible,
  selected,
  onSelect,
  onDone,
}: Props) {
  return (
    <BottomSheetModal visible={visible} onClose={onDone}>
      <Text style={[typography.titleMd, styles.title]}>Audio output</Text>

      <View style={styles.list} accessibilityRole="radiogroup">
        {OPTIONS.map(option => {
          const active = selected === option.value;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityState={{ checked: active }}
              accessibilityLabel={option.label}
              onPress={() => onSelect(option.value)}
              style={({ pressed }) => [
                styles.option,
                active ? styles.optionActive : styles.optionIdle,
                pressed && !active && styles.optionPressed,
              ]}>
              <View style={styles.optionLeft}>
                <MaterialIcons
                  name={option.icon}
                  size={22}
                  color={active ? colors.onPrimaryLight : colors.onSurface}
                />
                <Text
                  style={[
                    typography.labelLg,
                    active ? styles.labelActive : styles.labelIdle,
                  ]}>
                  {option.label}
                </Text>
              </View>

              <View
                style={[
                  styles.radioDot,
                  active ? styles.radioActive : styles.radioIdle,
                ]}>
                {active ? (
                  <MaterialIcons
                    name="check"
                    size={14}
                    color={colors.onPrimary}
                  />
                ) : null}
              </View>
            </Pressable>
          );
        })}
      </View>

      <SoftButton label="Done" variant="secondary" onPress={onDone} />
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.onSurface,
  },
  list: {
    gap: 10,
  },
  option: {
    minHeight: 56,
    paddingHorizontal: space.md,
    paddingVertical: 12,
    borderRadius: radii.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optionIdle: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  optionActive: {
    backgroundColor: colors.primaryLight,
    borderWidth: 2,
    borderColor: colors.primaryDark,
  },
  optionPressed: {
    backgroundColor: colors.surfaceSecondary,
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  labelIdle: {
    color: colors.onSurface,
  },
  labelActive: {
    color: colors.onPrimaryLight,
  },
  radioDot: {
    width: 20,
    height: 20,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioIdle: {
    borderWidth: 2,
    borderColor: colors.border,
  },
  radioActive: {
    backgroundColor: colors.primary,
  },
});
