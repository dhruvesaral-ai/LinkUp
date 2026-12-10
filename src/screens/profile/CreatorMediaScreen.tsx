import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { IconCircleButton } from '../../components/IconCircleButton';
import { ScreenSafeArea } from '../../components/ScreenSafeArea';
import { SoftButton } from '../../components/SoftButton';
import type { RootStackParamList } from '../../navigation/types';
import {
  accountService,
  type CreatorMedia,
} from '../../services/account.service';
import { colors, radii, space, typography } from '../../theme/tokens';
import { pickAndUploadCreatorVoice } from '../../utils/creatorVoiceSample';
import { pickProfilePhoto } from '../../utils/profileMedia';

type Props = NativeStackScreenProps<RootStackParamList, 'CreatorMedia'>;

export function CreatorMediaScreen({ navigation }: Props) {
  const [media, setMedia] = useState<CreatorMedia>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;
    accountService.creatorMedia().then(
      result => {
        if (active) setMedia(result.media);
      },
      failure => {
        if (active)
          setError(
            failure instanceof Error
              ? failure.message
              : 'Could not load creator media.',
          );
      },
    );
    return () => {
      active = false;
    };
  }, [revision]);

  async function run(
    action: () => Promise<{ media: CreatorMedia } | undefined>,
  ) {
    setBusy(true);
    setError('');
    try {
      const result = await action();
      if (result) setMedia(result.media);
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : 'Could not update creator media.',
      );
    } finally {
      setBusy(false);
    }
  }

  function refresh() {
    setError('');
    setMedia(undefined);
    setRevision(value => value + 1);
  }

  function move(index: number, step: number) {
    if (!media) return;
    const next = [...media.photoUrls];
    const target = index + step;
    [next[index], next[target]] = [next[target], next[index]];
    void run(() => accountService.saveCreatorPhotos(media.photoUrls, next));
  }

  return (
    <ScreenSafeArea style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.row}>
          <IconCircleButton
            icon="arrow-left"
            accessibilityLabel="Back to Profile"
            onPress={() => navigation.goBack()}
          />
          <Text style={typography.headlineMd}>Creator media</Text>
        </View>
        {error ? (
          <View style={styles.section}>
            <Text accessibilityRole="alert" style={styles.error}>
              {error}
            </Text>
            <SoftButton label="Refresh" disabled={busy} onPress={refresh} />
          </View>
        ) : !media ? (
          <ActivityIndicator accessibilityLabel="Loading creator media" />
        ) : null}
        {media && (
          <>
            <View style={styles.section}>
              <Text style={typography.titleLg}>
                Photos ({media.photoUrls.length}/5)
              </Text>
              <Text style={typography.bodySm}>
                The first photo is your Discover cover. Move photos up or down
                to change their order.
              </Text>
              {media.photoUrls.map((uri, index) => (
                <View key={uri} style={styles.row}>
                  <Image source={{ uri }} style={styles.thumbnail} />
                  <Text style={typography.labelMd}>{index + 1}</Text>
                  <IconCircleButton
                    icon="chevron-up"
                    accessibilityLabel={`Move photo ${index + 1} up`}
                    disabled={busy || index === 0}
                    onPress={() => move(index, -1)}
                  />
                  <IconCircleButton
                    icon="chevron-down"
                    accessibilityLabel={`Move photo ${index + 1} down`}
                    disabled={busy || index === media.photoUrls.length - 1}
                    onPress={() => move(index, 1)}
                  />
                  <IconCircleButton
                    icon="x"
                    accessibilityLabel={`Remove photo ${index + 1}`}
                    disabled={busy}
                    onPress={() =>
                      void run(() =>
                        accountService.saveCreatorPhotos(
                          media.photoUrls,
                          media.photoUrls.filter(photo => photo !== uri),
                        ),
                      )
                    }
                  />
                </View>
              ))}
              <SoftButton
                label="Add photo"
                disabled={busy || media.photoUrls.length >= 5}
                onPress={() =>
                  void run(async () => {
                    const uri = await pickProfilePhoto();
                    return uri
                      ? accountService.uploadCreatorPhoto(uri)
                      : undefined;
                  })
                }
              />
            </View>
            <View style={styles.section}>
              <Text style={typography.titleLg}>Voice intro</Text>
              <Text style={typography.bodySm}>
                Choose an MP3 or M4A file up to 4 MiB.
              </Text>
              <SoftButton
                label={
                  media.voiceSampleUrl
                    ? 'Replace voice sample'
                    : 'Upload voice sample'
                }
                disabled={busy}
                onPress={() => void run(pickAndUploadCreatorVoice)}
              />
              {media.voiceSampleUrl && (
                <>
                  <SoftButton
                    label="Play voice sample"
                    disabled={busy}
                    onPress={() =>
                      void run(async () => {
                        if (media.voiceSampleUrl)
                          await Linking.openURL(media.voiceSampleUrl);
                        return undefined;
                      })
                    }
                  />
                  <SoftButton
                    label="Remove voice sample"
                    disabled={busy}
                    onPress={() =>
                      void run(() => accountService.removeCreatorVoice())
                    }
                  />
                </>
              )}
            </View>
          </>
        )}
      </ScrollView>
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.surface },
  content: { padding: space.pageMargin, gap: space.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  section: { gap: space.sm },
  thumbnail: {
    width: 60,
    height: 60,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceSecondary,
  },
  error: { color: colors.onSurface },
});
