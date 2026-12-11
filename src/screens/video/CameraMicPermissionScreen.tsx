import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  Image,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { PERMISSIONS, requestMultiple, RESULTS } from 'react-native-permissions';
import { IconCircleButton } from '../../components/IconCircleButton';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { SoftButton } from '../../components/SoftButton';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'CameraMicPermission'>;

const CAMERA_MIC_ILLUSTRATION_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrAGcjTF9fivaTsJnXiNwnp7pMt40eqyNcaoAIh91hLUXXRrmT5LFtE58MdW4lowNGobafeeOEV0EKS_z5RLre444HbZ494izeMU2Sf4FYOsN5fQPHRhYVc8BmAAU9Z5vHGWX5K63Y1P6DSo9-i56HpdtY9pRL07EJSoUzeOeMpyTwMx0CE6rPa-JzZ6V-3ymqlY-ZTHkpl0mM1pn7awwzuI8MocBF6pPpvTTnvJ7dGbcKIJJHZuN72k';

/** Friendly camera and microphone permission prompt (with denied settings fallback) before video calls. */
export function CameraMicPermissionScreen({ navigation, route }: Props) {
  const { creatorId, peerName, creator } = route.params;
  const [denied, setDenied] = useState(false);

  const requestPermissions = async () => {
    try {
      const permissions =
        Platform.OS === 'ios'
          ? [PERMISSIONS.IOS.CAMERA, PERMISSIONS.IOS.MICROPHONE]
          : [PERMISSIONS.ANDROID.CAMERA, PERMISSIONS.ANDROID.RECORD_AUDIO];
      const statuses = await requestMultiple(permissions);
      const allGranted = permissions.every(perm => {
        const res = statuses[perm];
        return res === RESULTS.GRANTED || res === RESULTS.LIMITED;
      });
      if (allGranted) {
        navigation.replace('VoiceCall', {
          mode: 'video',
          creatorId,
          peerName,
          creator,
        });
        return;
      }
      setDenied(true);
    } catch {
      setDenied(true);
    }
  };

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
        <Pressable
          accessibilityRole="button"
          onPress={() => setDenied(prev => !prev)}
          style={styles.previewToggle}>
          <Text style={[typography.labelSm, styles.previewToggleText]}>
            {denied ? 'Preview default state' : 'Preview denied state'}
          </Text>
        </Pressable>
      </View>

      <View style={styles.center}>
        <View style={styles.illustrationWrap}>
          <Image
            source={{ uri: CAMERA_MIC_ILLUSTRATION_URL }}
            style={styles.illustration}
            resizeMode="contain"
          />
        </View>

        <View style={styles.copy}>
          <Text style={[typography.headlineLg, styles.headline]}>
            {denied
              ? 'Camera & mic access is off'
              : "Let's meet face to face."}
          </Text>
          <Text style={[typography.bodyMd, styles.supporting]}>
            {denied
              ? 'Please allow camera and microphone permissions in your device settings to join video calls.'
              : 'Vibelo needs camera and microphone access so you and creators can see and hear each other during video calls.'}
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        {denied ? (
          <>
            <SoftButton
              label="Open Settings"
              variant="primary"
              onPress={() => {
                Linking.openSettings().catch(() => {});
              }}
            />
            <SoftButton
              label="Cancel"
              variant="secondary"
              onPress={() => navigation.goBack()}
            />
          </>
        ) : (
          <>
            <SoftButton
              label="Enable Camera & Microphone"
              variant="primary"
              onPress={() => {
                requestPermissions().catch(() => setDenied(true));
              }}
            />
            <SoftButton
              label="Not Now"
              variant="secondary"
              onPress={() => navigation.goBack()}
            />
          </>
        )}
      </View>
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surface,
    paddingHorizontal: space.pageMargin,
    paddingTop: space.md,
    paddingBottom: space.xl,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  previewToggle: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  previewToggleText: {
    color: colors.onSurfaceVariant,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.lg,
  },
  illustrationWrap: {
    width: 176,
    height: 176,
    borderRadius: radii.xl,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  illustration: {
    width: '100%',
    height: '100%',
  },
  copy: {
    maxWidth: 320,
    alignItems: 'center',
    gap: space.sm,
  },
  headline: {
    color: colors.onSurface,
    textAlign: 'center',
  },
  supporting: {
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  footer: {
    gap: 10,
  },
});
