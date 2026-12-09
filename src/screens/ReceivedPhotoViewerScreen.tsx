import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  Image,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { IconCircleButton } from '../components/IconCircleButton';
import { ReportCreatorSheet } from '../components/safety/ReportCreatorSheet';
import { SensitivePhotoWarning } from '../components/safety/SensitivePhotoWarning';
import type { RootStackParamList } from '../navigation/types';
import { colors, radii, space, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'ReceivedPhotoViewer'>;

export function ReceivedPhotoViewerScreen({ navigation, route }: Props) {
  const {
    senderName,
    senderAvatarUri,
    senderVerified,
    photoUri,
    timestamp,
    caption,
  } = route.params;
  const [revealed, setRevealed] = useState(false);
  const [reportSheetOpen, setReportSheetOpen] = useState(false);

  return (
    <SafeAreaView
      edges={['top', 'bottom', 'left', 'right']}
      style={styles.screen}>
      <StatusBar barStyle="light-content" />

      <View style={styles.header}>
        <View style={styles.senderRow}>
          <Image
            source={{ uri: senderAvatarUri }}
            style={styles.avatar}
            resizeMode="cover"
          />
          <View style={styles.senderCopy}>
            <View style={styles.nameRow}>
              <Text numberOfLines={1} style={[typography.labelLg, styles.name]}>
                {senderName}
              </Text>
              {senderVerified ? (
                <MaterialIcons
                  name="verified"
                  size={16}
                  color={colors.primary}
                />
              ) : null}
            </View>
            <Text style={[typography.bodySm, styles.timestamp]}>
              {timestamp}
            </Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          <IconCircleButton
            icon="flag"
            accessibilityLabel="Report photo"
            onPress={() => setReportSheetOpen(true)}
          />
          <IconCircleButton
            icon="x"
            accessibilityLabel="Close photo viewer"
            onPress={() => navigation.goBack()}
          />
        </View>
      </View>

      <View style={styles.imageStage}>
        <SensitivePhotoWarning
          photoUri={photoUri}
          revealed={revealed}
          onToggleReveal={() => setRevealed(prev => !prev)}
          onKeepHidden={() => navigation.goBack()}
          onReportPhoto={() => setReportSheetOpen(true)}
        />
      </View>

      <View style={styles.footer}>
        {caption ? (
          <Text style={[typography.bodyMd, styles.caption]}>{caption}</Text>
        ) : null}
      </View>

      <ReportCreatorSheet
        visible={reportSheetOpen}
        creatorName={senderName}
        creatorAvatarUri={senderAvatarUri}
        initialCategory="Nudity or sexual content"
        onContinue={category => {
          setReportSheetOpen(false);
          navigation.replace('ReportDetails', {
            creatorName: senderName,
            creatorAvatarUri: senderAvatarUri,
            category,
            relatedSession: 'Shared photo',
          });
        }}
        onClose={() => setReportSheetOpen(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.onSurface,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: space.pageMargin,
    paddingVertical: space.md,
  },
  senderRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minWidth: 0,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  senderCopy: {
    flex: 1,
    minWidth: 0,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
  },
  name: {
    color: colors.white,
    flexShrink: 1,
  },
  timestamp: {
    color: colors.surfaceSecondary,
    fontVariant: ['tabular-nums'],
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  imageStage: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: space.md,
    justifyContent: 'center',
  },
  fullImage: {
    width: '100%',
    height: '100%',
    borderRadius: radii.lg,
  },
  footer: {
    paddingHorizontal: space.pageMargin,
    paddingVertical: 20,
    minHeight: 56,
  },
  caption: {
    color: colors.white,
  },
});
