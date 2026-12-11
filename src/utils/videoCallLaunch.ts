import type { NavigationProp } from '@react-navigation/native';
import { Platform } from 'react-native';
import { checkMultiple, PERMISSIONS, RESULTS } from 'react-native-permissions';
import type { DiscoverCreator } from '../data/mockCreators';
import type { RootStackParamList } from '../navigation/types';

export async function launchVideoCallFlow(
  navigation: Pick<NavigationProp<RootStackParamList>, 'navigate'>,
  creator: DiscoverCreator,
  peerName = creator.fullName,
) {
  const permissions =
    Platform.OS === 'ios'
      ? [PERMISSIONS.IOS.CAMERA, PERMISSIONS.IOS.MICROPHONE]
      : [PERMISSIONS.ANDROID.CAMERA, PERMISSIONS.ANDROID.RECORD_AUDIO];
  const statuses = await checkMultiple(permissions).catch(() => null);

  const allGranted =
    statuses !== null &&
    permissions.every(perm => {
      const status = statuses[perm];
      return status === RESULTS.GRANTED || status === RESULTS.LIMITED;
    });

  if (allGranted) {
    navigation.navigate('VoiceCall', {
      mode: 'video',
      creatorId: creator.id,
      peerName,
      creator,
    });
    return;
  }

  navigation.navigate('CameraMicPermission', {
    creatorId: creator.id,
    peerName,
    creator,
  });
}
