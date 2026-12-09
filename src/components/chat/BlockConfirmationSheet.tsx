import React, { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { BottomSheetModal } from '../BottomSheetModal';
import { SoftButton } from '../SoftButton';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = {
  visible: boolean;
  creatorName: string;
  creatorAvatarUri?: string;
  /** When true, displays a confirmation state inside the sheet after blocking. */
  showSuccessStep?: boolean;
  onConfirmBlock: () => void;
  onCancel: () => void;
};

export function BlockConfirmationSheet({
  visible,
  creatorName,
  creatorAvatarUri,
  showSuccessStep = false,
  onConfirmBlock,
  onCancel,
}: Props) {
  const [blockedDone, setBlockedDone] = useState(false);

  useEffect(() => {
    if (!visible) {
      setBlockedDone(false);
    }
  }, [visible]);

  const firstName = creatorName.split(' ')[0] || creatorName;

  const handleConfirm = () => {
    if (showSuccessStep) {
      setBlockedDone(true);
      return;
    }
    onConfirmBlock();
  };

  const handleDone = () => {
    setBlockedDone(false);
    onConfirmBlock();
  };

  return (
    <BottomSheetModal visible={visible} onClose={onCancel}>
      {blockedDone ? (
        <View style={styles.doneHero}>
          <View style={styles.doneIconCircle}>
            <MaterialIcons name="check" size={28} color={colors.onSuccess} />
          </View>
          <View style={styles.doneCopy}>
            <Text style={[typography.headlineMd, styles.headlineCenter]}>
              {creatorName} is blocked
            </Text>
            <Text style={[typography.bodyMd, styles.supportingCenter]}>
              They can no longer contact you and won’t appear in your Discover
              feed.
            </Text>
          </View>
          <SoftButton
            label="Done"
            variant="primary"
            onPress={handleDone}
            style={styles.fullWidthBtn}
          />
        </View>
      ) : (
        <>
          <View style={styles.headerRow}>
            {creatorAvatarUri ? (
              <Image
                source={{ uri: creatorAvatarUri }}
                style={styles.avatar}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.iconCircle}>
                <MaterialIcons name="block" size={24} color={colors.error} />
              </View>
            )}
            <View style={styles.headerCopy}>
              <Text style={[typography.headlineMd, styles.headline]}>
                Block {creatorName}?
              </Text>
              <Text style={[typography.bodySm, styles.subHeadline]}>
                You can unblock anytime in Privacy &amp; safety.
              </Text>
            </View>
          </View>

          <View style={styles.infoBox}>
            <InfoBullet
              icon="chat-bubble-outline"
              text={`${firstName} will no longer be able to message or call you.`}
            />
            <InfoBullet
              icon="notifications-off"
              text={`You will no longer receive communication from ${firstName}.`}
            />
            <InfoBullet
              icon="explore-off"
              text={`${firstName} will be removed from your personalized recommendations.`}
            />
            <InfoBullet
              icon="visibility-off"
              text="Blocking does not notify the creator directly."
            />
          </View>

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Block ${creatorName}`}
              onPress={handleConfirm}
              style={({ pressed }) => [
                styles.blockBtn,
                pressed && styles.blockBtnPressed,
              ]}>
              <Text style={[typography.labelLg, styles.blockBtnText]}>
                Block Creator
              </Text>
            </Pressable>

            <SoftButton label="Cancel" variant="secondary" onPress={onCancel} />
          </View>
        </>
      )}
    </BottomSheetModal>
  );
}

function InfoBullet({ icon, text }: { icon: string; text: string }) {
  return (
    <View style={styles.bulletRow}>
      <MaterialIcons
        name={icon}
        size={18}
        color={colors.onSurfaceSecondary}
        style={styles.bulletIcon}
      />
      <Text style={[typography.bodySm, styles.bulletText]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingTop: space.xs,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCopy: {
    flex: 1,
    gap: 2,
  },
  headline: {
    color: colors.onSurface,
  },
  subHeadline: {
    color: colors.onSurfaceVariant,
  },
  infoBox: {
    backgroundColor: colors.surfaceSecondary,
    borderRadius: radii.lg,
    padding: space.md,
    gap: 10,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  bulletIcon: {
    marginTop: 1,
  },
  bulletText: {
    flex: 1,
    color: colors.onSurfaceSecondary,
  },
  actions: {
    gap: space.sm,
    paddingTop: space.xs,
  },
  blockBtn: {
    minHeight: 52,
    borderRadius: radii.pill,
    backgroundColor: colors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  blockBtnPressed: {
    opacity: 0.88,
  },
  blockBtnText: {
    color: colors.onError,
  },
  doneHero: {
    alignItems: 'center',
    gap: space.md,
    paddingTop: space.sm,
  },
  doneIconCircle: {
    width: 56,
    height: 56,
    borderRadius: radii.pill,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneCopy: {
    alignItems: 'center',
    gap: 6,
    maxWidth: 290,
  },
  headlineCenter: {
    color: colors.onSurface,
    textAlign: 'center',
  },
  supportingCenter: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  fullWidthBtn: {
    width: '100%',
  },
});
