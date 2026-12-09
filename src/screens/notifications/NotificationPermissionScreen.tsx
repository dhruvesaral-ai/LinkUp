import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { requestNotifications, RESULTS } from 'react-native-permissions';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { NotificationPermissionDeniedSheet } from '../../components/notifications/NotificationPermissionDeniedSheet';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { SoftButton } from '../../components/SoftButton';
import { MOCK_CREATORS } from '../../data/mockCreators';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'NotificationPermission'>;

/** Friendly pre-prompt explaining notification value before triggering OS permission dialog. */
export function NotificationPermissionScreen({ navigation }: Props) {
  const [deniedSheetOpen, setDeniedSheetOpen] = useState(false);
  const sampleCreator = MOCK_CREATORS[0];

  const enableNotifications = async () => {
    try {
      const { status } = await requestNotifications([
        'alert',
        'sound',
        'badge',
      ]);
      if (status === RESULTS.GRANTED || status === RESULTS.LIMITED) {
        navigation.replace('NotificationCentre');
        return;
      }
      setDeniedSheetOpen(true);
    } catch {
      setDeniedSheetOpen(true);
    }
  };

  return (
    <ScreenSafeArea
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}>
      <View style={styles.center}>
        <View style={styles.bellCircle}>
          <MaterialIcons
            name="notifications-active"
            size={48}
            color={colors.primaryDark}
          />
        </View>

        <View style={styles.copy}>
          <Text style={[typography.headlineLg, styles.headline]}>
            Don&apos;t miss a good conversation.
          </Text>
          <Text style={[typography.bodyMd, styles.supporting]}>
            Get notified when someone messages you, calls you or becomes
            available to talk.
          </Text>
        </View>

        <View style={styles.sampleCard}>
          <Image
            source={{ uri: sampleCreator.photos[0] }}
            style={styles.sampleAvatar}
            resizeMode="cover"
          />
          <View style={styles.sampleCopy}>
            <View style={styles.sampleTop}>
              <Text style={[typography.labelMd, styles.sampleName]}>
                {sampleCreator.fullName}
              </Text>
              <Text style={[typography.labelSm, styles.sampleTime]}>now</Text>
            </View>
            <Text numberOfLines={1} style={[typography.bodySm, styles.sampleMsg]}>
              “Hey! Free for a quick voice catch-up?”
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <SoftButton
          label="Enable Notifications"
          variant="primary"
          onPress={() => {
            enableNotifications().catch(() => setDeniedSheetOpen(true));
          }}
        />
        <Pressable
          accessibilityRole="button"
          onPress={() => setDeniedSheetOpen(true)}
          style={styles.notNowBtn}>
          <Text style={[typography.labelMd, styles.notNowText]}>Not Now</Text>
        </Pressable>
      </View>

      <NotificationPermissionDeniedSheet
        visible={deniedSheetOpen}
        onClose={() => {
          setDeniedSheetOpen(false);
          navigation.goBack();
        }}
      />
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surface,
    paddingHorizontal: space.pageMargin,
    paddingTop: space.xl,
    paddingBottom: space.xl,
    justifyContent: 'space-between',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
  },
  bellCircle: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    maxWidth: 300,
    alignItems: 'center',
    gap: 8,
  },
  headline: {
    color: colors.onSurface,
    textAlign: 'center',
  },
  supporting: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  sampleCard: {
    width: '100%',
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sampleAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sampleCopy: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  sampleTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sampleName: {
    color: colors.onSurface,
  },
  sampleTime: {
    color: colors.onSurfaceVariant,
  },
  sampleMsg: {
    color: colors.onSurfaceVariant,
  },
  footer: {
    gap: 10,
  },
  notNowBtn: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notNowText: {
    color: colors.onSurfaceVariant,
  },
});
