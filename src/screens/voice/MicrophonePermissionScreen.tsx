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
import { PERMISSIONS, request, RESULTS } from 'react-native-permissions';
import { IconCircleButton } from '../../components/IconCircleButton';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { SoftButton } from '../../components/SoftButton';
import type { RootStackParamList } from '../../navigation/types';
import { colors, radii, space, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'MicrophonePermission'>;

const MIC_ILLUSTRATION_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrAWgOc9OLkML4VROEMofVGB0ATeV1O35MEnrX5W7NqOkSzfMHw63yy1IJqQldSpPyvTm5xeR8GD2cbgodgJSfLVhHh0X6GflT4YMwQpRL0mG4mYP_ieDjTzumTBNjKq44WtTOFZbElN5ZFjduF8uNyvFtaK_YtgozIm3CwGAfpBPWJW0xmY8uKHgwqFWBMB8ze7SkVjqManxapT19vuQq2oBcCSkl-qTbbq-t0uEJfq6Rd0UQYezG4GyQ';

export function MicrophonePermissionScreen({ navigation, route }: Props) {
  const { creatorId, peerName, creator } = route.params;
  const [denied, setDenied] = useState(false);

  const requestMicrophone = async () => {
    try {
      const permission =
        Platform.OS === 'ios'
          ? PERMISSIONS.IOS.MICROPHONE
          : PERMISSIONS.ANDROID.RECORD_AUDIO;
      const result = await request(permission);
      if (result === RESULTS.GRANTED || result === RESULTS.LIMITED) {
        navigation.replace('VoiceCall', {
          callId: `call-${creatorId}`,
          peerName,
          creatorId,
          creator,
          initialPhase: 'outgoing',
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
            source={{ uri: MIC_ILLUSTRATION_URL }}
            style={styles.illustration}
            resizeMode="contain"
          />
        </View>

        <View style={styles.copy}>
          <Text style={[typography.headlineLg, styles.headline]}>
            {denied ? 'Microphone access is off' : "Let's hear your hello."}
          </Text>
          <Text style={[typography.bodyMd, styles.supporting]}>
            {denied
              ? 'Please allow microphone access in your device settings to start a voice call.'
              : 'Vibelo needs access to your microphone so creators can hear you clearly during private voice calls.'}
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
                void Linking.openSettings();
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
              label="Enable Microphone"
              variant="primary"
              onPress={() => {
                void requestMicrophone();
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
    justifyContent: 'space-between',
    paddingHorizontal: space.pageMargin,
    paddingTop: space.md,
    paddingBottom: space.lg,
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
    alignItems: 'center',
    gap: space.lg,
    paddingVertical: space.lg,
  },
  illustrationWrap: {
    width: 176,
    height: 176,
    borderRadius: radii.xl,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  illustration: {
    width: '100%',
    height: '100%',
  },
  copy: {
    alignItems: 'center',
    gap: space.sm,
    maxWidth: 320,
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
