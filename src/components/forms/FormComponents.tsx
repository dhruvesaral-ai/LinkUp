import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  type TextInputProps,
  View,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { colors, radii, space, typography } from '../../theme/tokens';

type BaseInputProps = Omit<TextInputProps, 'style'> & {
  label?: string;
  helperText?: string;
  errorText?: string;
  disabled?: boolean;
};

/** Standard rounded text input supporting focused, helper, error, and disabled states. */
export function FormTextInput({
  label,
  helperText,
  errorText,
  disabled = false,
  ...rest
}: BaseInputProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.field}>
      {label ? (
        <Text
          style={[
            typography.labelMd,
            disabled ? styles.labelDisabled : styles.label,
          ]}>
          {label}
        </Text>
      ) : null}
      <TextInput
        editable={!disabled}
        onFocus={e => {
          setFocused(true);
          rest.onFocus?.(e);
        }}
        onBlur={e => {
          setFocused(false);
          rest.onBlur?.(e);
        }}
        placeholderTextColor={colors.muted}
        style={[
          typography.bodyMd,
          styles.inputBox,
          focused && styles.inputFocused,
          Boolean(errorText) && styles.inputError,
          disabled && styles.inputDisabled,
        ]}
        {...rest}
      />
      {errorText ? (
        <View style={styles.errorRow}>
          <MaterialIcons name="error-outline" size={16} color={colors.error} />
          <Text style={[typography.labelSm, styles.errorLabel]}>
            {errorText}
          </Text>
        </View>
      ) : helperText ? (
        <Text style={[typography.bodySm, styles.helperLabel]}>{helperText}</Text>
      ) : null}
    </View>
  );
}

/** Pill-shaped search bar matching Discover, Chats, Calls, and Help Centre. */
export function FormSearchInput({
  value,
  onChangeText,
  onClear,
  placeholder = 'Search...',
}: {
  value: string;
  onChangeText: (text: string) => void;
  onClear?: () => void;
  placeholder?: string;
}) {
  const [focused, setFocused] = useState(false);

  return (
    <View
      style={[
        styles.searchPill,
        focused && styles.searchPillFocused,
      ]}>
      <MaterialIcons name="search" size={20} color={colors.onSurfaceVariant} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        placeholderTextColor={colors.onSurfaceVariant}
        style={[typography.bodyMd, styles.searchInput]}
        returnKeyType="search"
      />
      {value && onClear ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          onPress={onClear}>
          <MaterialIcons
            name="close"
            size={18}
            color={colors.onSurfaceVariant}
          />
        </Pressable>
      ) : null}
    </View>
  );
}

/** Multiline rounded textarea preserving Soft Honey borders and helper/error support. */
export function FormMultilineInput({
  label,
  helperText,
  errorText,
  disabled = false,
  ...rest
}: BaseInputProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.field}>
      {label ? (
        <Text style={[typography.labelMd, styles.label]}>{label}</Text>
      ) : null}
      <TextInput
        multiline
        numberOfLines={4}
        textAlignVertical="top"
        editable={!disabled}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholderTextColor={colors.muted}
        style={[
          typography.bodyMd,
          styles.textareaBox,
          focused && styles.inputFocused,
          Boolean(errorText) && styles.inputError,
          disabled && styles.inputDisabled,
        ]}
        {...rest}
      />
      {errorText ? (
        <Text style={[typography.labelSm, styles.errorLabel]}>{errorText}</Text>
      ) : helperText ? (
        <Text style={[typography.bodySm, styles.helperLabel]}>{helperText}</Text>
      ) : null}
    </View>
  );
}

/** Selector button styled to match FormTextInput for Dropdown or Date Picker modals. */
export function FormSelectorField({
  label,
  value,
  icon = 'keyboard-arrow-down',
  onPress,
}: {
  label: string;
  value: string;
  icon?: string;
  onPress: () => void;
}) {
  return (
    <View style={styles.field}>
      <Text style={[typography.labelMd, styles.label]}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value}`}
        onPress={onPress}
        style={styles.selectorBox}>
        <Text numberOfLines={1} style={[typography.bodyMd, styles.selectorText]}>
          {value}
        </Text>
        <MaterialIcons name={icon} size={20} color={colors.onSurfaceVariant} />
      </Pressable>
    </View>
  );
}

export function FormCheckboxRow({
  label,
  checked,
  onToggle,
}: {
  label: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={onToggle}
      style={styles.controlRow}>
      <Text style={[typography.bodyMd, styles.controlText]}>{label}</Text>
      <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
        {checked ? (
          <MaterialIcons name="check" size={14} color={colors.onPrimary} />
        ) : null}
      </View>
    </Pressable>
  );
}

export function FormRadioRow({
  label,
  selected,
  onSelect,
}: {
  label: string;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={onSelect}
      style={styles.controlRow}>
      <Text style={[typography.bodyMd, styles.controlText]}>{label}</Text>
      <View style={[styles.radio, selected && styles.radioSelected]}>
        {selected ? <View style={styles.radioDot} /> : null}
      </View>
    </Pressable>
  );
}

export function FormToggleRow({
  label,
  value,
  onValueChange,
}: {
  label: string;
  value: boolean;
  onValueChange: (next: boolean) => void;
}) {
  return (
    <View style={styles.controlRow}>
      <Text style={[typography.bodyMd, styles.controlText]}>{label}</Text>
      <Switch
        accessibilityLabel={label}
        value={value}
        onValueChange={onValueChange}
        trackColor={{
          false: colors.surfaceSecondary,
          true: colors.primary,
        }}
        thumbColor={value ? colors.onPrimary : colors.onSurfaceVariant}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: 6,
  },
  label: {
    color: colors.onSurface,
  },
  labelDisabled: {
    color: colors.onSurfaceVariant,
  },
  inputBox: {
    minHeight: 48,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: space.md,
    color: colors.onSurface,
  },
  textareaBox: {
    minHeight: 96,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    color: colors.onSurface,
  },
  inputFocused: {
    borderWidth: 2,
    borderColor: colors.primaryDark,
  },
  inputError: {
    borderWidth: 2,
    borderColor: colors.error,
  },
  inputDisabled: {
    backgroundColor: colors.surfaceSecondary,
    color: colors.onSurfaceSecondary,
  },
  helperLabel: {
    color: colors.onSurfaceVariant,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  errorLabel: {
    color: colors.error,
  },
  searchPill: {
    minHeight: 48,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  searchPillFocused: {
    borderColor: colors.primaryDark,
    backgroundColor: colors.surfaceCard,
  },
  searchInput: {
    flex: 1,
    color: colors.onSurface,
    paddingVertical: 8,
  },
  selectorBox: {
    minHeight: 48,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  selectorText: {
    flex: 1,
    color: colors.onSurface,
  },
  controlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    paddingVertical: 4,
  },
  controlText: {
    flex: 1,
    color: colors.onSurface,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primaryDark,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: radii.pill,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    borderColor: colors.primaryDark,
  },
  radioDot: {
    width: 11,
    height: 11,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryDark,
  },
});
