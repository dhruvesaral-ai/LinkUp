import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { IconCircleButton } from '../../components/IconCircleButton';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { SoftButton } from '../../components/SoftButton';
import { useSupportSafety } from '../../context/SupportSafetyContext';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'AccountRestricted'>;

export function AccountRestrictedScreen({ navigation }: Props) {
  const { restriction } = useSupportSafety();

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}>
      <View style={styles.header}>
        <IconCircleButton
          icon="arrow-left"
          accessibilityLabel="Back"
          onPress={() => navigation.goBack()}
        />
        <Text style={[typography.headlineMd, styles.headerTitle]}>
          Account status
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.iconCircle}>
            <MaterialIcons
              name="pause-circle-outline"
              size={34}
              color={colors.onPrimaryLight}
            />
          </View>
          <View style={styles.statusPill}>
            <Text style={[typography.labelSm, styles.statusPillText]}>
              {restriction.appealSubmitted
                ? 'Review requested'
                : restriction.statusLabel}
            </Text>
          </View>
          <Text style={[typography.headlineMd, styles.headline]}>
            Your account has a temporary restriction
          </Text>
        </View>

        <View style={styles.detailsCard}>
          <View style={styles.rowBetween}>
            <Text style={[typography.bodyMd, styles.detailLabel]}>Reference</Text>
            <Text style={[typography.labelMd, styles.detailValue]}>
              {restriction.reference}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.rowStack}>
            <Text style={[typography.bodySm, styles.detailLabel]}>Reason</Text>
            <Text style={[typography.labelMd, styles.detailValue]}>
              {restriction.reason}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.rowStack}>
            <Text style={[typography.bodySm, styles.detailLabel]}>
              Affected features
            </Text>
            <Text style={[typography.labelMd, styles.detailValue]}>
              {restriction.affectedFeatures}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.rowBetween}>
            <Text style={[typography.bodyMd, styles.detailLabel]}>Duration</Text>
            <Text style={[typography.labelMd, styles.detailValue]}>
              {restriction.duration}
            </Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate('CommunityGuidelines')}
          style={({ pressed }) => [
            styles.guidelinesRow,
            pressed && styles.pressed,
          ]}>
          <Text style={[typography.labelMd, styles.detailValue]}>
            Read Community Guidelines
          </Text>
          <MaterialIcons
            name="chevron-right"
            size={20}
            color={colors.onSurfaceVariant}
          />
        </Pressable>

        <View style={styles.actions}>
          <SoftButton
            label={
              restriction.appealSubmitted ? 'Review Submitted' : 'Request Review'
            }
            variant="primary"
            onPress={() => navigation.navigate('RequestAccountReview')}
          />
          <SoftButton
            label="Contact Support"
            variant="secondary"
            onPress={() =>
              navigation.navigate('ContactSupport', {
                initialCategory: 'Privacy & safety',
                initialSubject: `Review enquiry (${restriction.reference})`,
              })
            }
          />
        </View>
      </ScrollView>
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surface,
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
    gap: space.lg,
  },
  hero: {
    alignItems: 'center',
    gap: space.sm,
  },
  iconCircle: {
    width: 68,
    height: 68,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusPill: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSecondary,
  },
  statusPillText: {
    color: colors.onSurfaceSecondary,
  },
  headline: {
    color: colors.onSurface,
    textAlign: 'center',
  },
  detailsCard: {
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
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    paddingHorizontal: space.md,
    paddingVertical: 14,
  },
  rowStack: {
    gap: 4,
    paddingHorizontal: space.md,
    paddingVertical: 14,
  },
  detailLabel: {
    color: colors.onSurfaceVariant,
  },
  detailValue: {
    color: colors.onSurface,
  },
  guidelinesRow: {
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: space.md,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actions: {
    gap: space.sm,
  },
  pressed: {
    opacity: 0.85,
  },
});
