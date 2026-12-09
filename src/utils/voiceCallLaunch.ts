import type { NavigationProp } from '@react-navigation/native';
import { Platform } from 'react-native';
import { check, PERMISSIONS, RESULTS } from 'react-native-permissions';
import type { DiscoverCreator } from '../data/mockCreators';
import type { RootStackParamList } from '../navigation/types';

export async function launchVoiceCallFlow(
  navigation: Pick<NavigationProp<RootStackParamList>, 'navigate'>,
  creator: DiscoverCreator,
  peerName = creator.fullName,
) {
  const permission =
    Platform.OS === 'ios'
      ? PERMISSIONS.IOS.MICROPHONE
      : PERMISSIONS.ANDROID.RECORD_AUDIO;
  const status = await check(permission).catch(() => RESULTS.DENIED);

  if (status === RESULTS.GRANTED || status === RESULTS.LIMITED) {
    navigation.navigate('VoiceCall', {
      callId: `call-${creator.id}`,
      peerName,
      creatorId: creator.id,
      creator,
      initialPhase: 'outgoing',
    });
    return;
  }

  navigation.navigate('MicrophonePermission', {
    creatorId: creator.id,
    peerName,
    creator,
  });
}
