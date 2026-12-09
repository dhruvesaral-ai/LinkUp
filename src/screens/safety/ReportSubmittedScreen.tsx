import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { BlockConfirmationSheet } from '../../components/chat/BlockConfirmationSheet';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { SoftButton } from '../../components/SoftButton';
import { useProfileSettings } from '../../context/ProfileSettingsContext';
import { findMockCreator } from '../../data/mockCreators';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'ReportSubmitted'>;

export function ReportSubmittedScreen({ navigation, route }: Props) {
  const { reference, creatorId, creatorName, creatorAvatarUri, alreadyBlocked } =
    route.params;
  const { blockCreatorAccount } = useProfileSettings();
  const [blockSheetOpen, setBlockSheetOpen] = useState(false);
  const [blockedNow, setBlockedNow] = useState(Boolean(alreadyBlocked));

  const showBlockButton = Boolean(creatorName) && !blockedNow;

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}>
      <View style={styles.center}>
        <View style={styles.illustration}>
          <MaterialIcons
            name="verified-user"
            size={48}
            color={colors.onPrimaryLight}
          />
        </View>

        <View style={styles.copy}>
          <Text style={[typography.headlineLg, styles.headline]}>
            Thank you for speaking up.
          </Text>
          <Text style={[typography.bodyMd, styles.supporting]}>
            Our safety team will review your report.
          </Text>
        </View>

        <View style={styles.refCard}>
          <Text style={[typography.bodyMd, styles.refLabel]}>
            Report reference
          </Text>
          <Text style={[typography.labelMd, styles.refValue]}>{reference}</Text>
        </View>
      </View>

      <View style={styles.footer}>
        <SoftButton
          label="Return to Discover"
          variant="primary"
          onPress={() => navigation.navigate('Main')}
        />

        {showBlockButton ? (
          <SoftButton
            label="Block Creator"
            variant="secondary"
            onPress={() => setBlockSheetOpen(true)}
          />
        ) : null}
      </View>

      {creatorName ? (
        <BlockConfirmationSheet
          visible={blockSheetOpen}
          creatorName={creatorName}
          creatorAvatarUri={creatorAvatarUri}
          showSuccessStep
          onConfirmBlock={() => {
            setBlockSheetOpen(false);
            setBlockedNow(true);
            if (creatorId) {
              const found = findMockCreator(creatorId);
              if (found) {
                blockCreatorAccount(found);
              }
            }
          }}
          onCancel={() => setBlockSheetOpen(false)}
        />
      ) : null}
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
