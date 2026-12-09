import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { SoftButton } from '../../components/SoftButton';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'SupportRequestSubmitted'
>;

export function SupportRequestSubmittedScreen({ navigation, route }: Props) {
  const { ticketId, reference } = route.params;

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}>
      <View style={styles.center}>
        <View style={styles.illustration}>
          <MaterialIcons
            name="mark-email-read"
            size={48}
            color={colors.onPrimaryLight}
          />
        </View>

        <View style={styles.copy}>
          <Text style={[typography.headlineLg, styles.headline]}>
            We&apos;re here to help.
          </Text>
          <Text style={[typography.bodyMd, styles.supporting]}>
            We’ve received your request. Updates and replies will appear in My
            Support Tickets.
          </Text>
        </View>

        <View style={styles.refCard}>
          <Text style={[typography.bodyMd, styles.refLabel]}>
            Ticket reference
          </Text>
          <Text style={[typography.labelMd, styles.refValue]}>{reference}</Text>
        </View>
      </View>

      <View style={styles.footer}>
        <SoftButton
          label="View Ticket"
          variant="primary"
          onPress={() =>
            navigation.replace('SupportTicketDetails', { ticketId })
          }
        />
        <SoftButton
          label="Back to Profile"
          variant="secondary"
          onPress={() => navigation.navigate('Main')}
        />
      </View>
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surface,
    paddingHorizontal: space.pageMargin,
    paddingBottom: space.lg,
    justifyContent: 'space-between',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.lg,
  },
  illustration: {
    width: 108,
    height: 108,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    alignItems: 'center',
    gap: space.xs,
    maxWidth: 300,
  },
  headline: {
    color: colors.onSurface,
    textAlign: 'center',
  },
  supporting: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  refCard: {
    width: '100%',
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: space.md,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  refLabel: {
    color: colors.onSurfaceVariant,
  },
  refValue: {
    color: colors.onSurface,
  },
  footer: {
    gap: space.sm,
  },
});
