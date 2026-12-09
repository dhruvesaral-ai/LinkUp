import React, { useEffect, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {
  REPORT_CATEGORIES,
  type ReportCategory,
} from '../../context/SupportSafetyContext';
import { colors, radii, space, typography } from '../../theme/tokens';
import { BottomSheetModal } from '../BottomSheetModal';
import { IconCircleButton } from '../IconCircleButton';
import { SoftButton } from '../SoftButton';

type Props = {
  visible: boolean;
  creatorName: string;
  creatorAvatarUri?: string;
  initialCategory?: ReportCategory;
  onContinue: (category: ReportCategory) => void;
  onClose: () => void;
};

/** Bottom sheet with the 9 safety report categories before entering report details. */
export function ReportCreatorSheet({
  visible,
  creatorName,
  creatorAvatarUri,
  initialCategory = 'Inappropriate behaviour',
  onContinue,
  onClose,
}: Props) {
  const [selected, setSelected] = useState<ReportCategory>(initialCategory);

  useEffect(() => {
    if (visible) {
      setSelected(initialCategory);
    }
  }, [visible, initialCategory]);

  return (
    <BottomSheetModal visible={visible} onClose={onClose}>
      <View style={styles.header}>
        <View style={styles.creatorRow}>
          {creatorAvatarUri ? (
            <Image
              source={{ uri: creatorAvatarUri }}
              style={styles.avatar}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.avatarFallback}>
              <MaterialIcons
                name="person"
                size={20}
                color={colors.onSurfaceVariant}
              />
            </View>
          )}
          <View style={styles.titleCopy}>
            <Text
              numberOfLines={1}
              style={[typography.labelMd, styles.creatorTitle]}>
              Report {creatorName}
            </Text>
            <Text style={[typography.titleLg, styles.heading]}>
              Tell us what happened
            </Text>
          </View>
        </View>
        <IconCircleButton
          icon="x"
          accessibilityLabel="Close report sheet"
          onPress={onClose}
        />
      </View>

      <ScrollView
        style={styles.listScroll}
        contentContainerStyle={styles.listBox}
        showsVerticalScrollIndicator={false}>
        {REPORT_CATEGORIES.map((category, idx) => {
          const active = selected === category;
          return (
            <React.Fragment key={category}>
              {idx > 0 ? <View style={styles.divider} /> : null}
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ checked: active }}
                accessibilityLabel={category}
                onPress={() => setSelected(category)}
                style={[styles.catRow, active && styles.catRowActive]}>
                <Text
                  style={[
                    typography.labelMd,
                    styles.catLabel,
                    active && styles.catLabelActive,
                  ]}>
                  {category}
                </Text>
                <View style={[styles.radio, active && styles.radioActive]}>
                  {active ? (
                    <MaterialIcons
                      name="check"
                      size={14}
                      color={colors.surface}
                    />
                  ) : null}
                </View>
              </Pressable>
            </React.Fragment>
          );
        })}
      </ScrollView>

      <Text style={[typography.bodySm, styles.note]}>
        Reporting is always free and confidential.
      </Text>

      <SoftButton
        label="Continue"
        variant="primary"
        onPress={() => onContinue(selected)}
      />
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  creatorRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    minWidth: 0,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatarFallback: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleCopy: {
    flex: 1,
    minWidth: 0,
  },
  creatorTitle: {
    color: colors.onSurfaceVariant,
  },
  heading: {
    color: colors.onSurface,
  },
  listScroll: {
    maxHeight: 330,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceCard,
  },
  listBox: {
    overflow: 'hidden',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    paddingHorizontal: space.md,
    paddingVertical: 13,
  },
  catRowActive: {
    backgroundColor: colors.primaryLight,
  },
  catLabel: {
    flex: 1,
    color: colors.onSurface,
  },
  catLabelActive: {
    color: colors.onPrimaryLight,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: radii.pill,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioActive: {
    backgroundColor: colors.onPrimary,
    borderColor: colors.onPrimary,
  },
  note: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
});
