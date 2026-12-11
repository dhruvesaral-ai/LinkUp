import type { NavigationProp } from '@react-navigation/native';
import { Alert } from 'react-native';
import type { RootStackParamList } from '../navigation/types';
import { accountService } from '../services/account.service';

export async function viewCallCreator(
  navigation: Pick<NavigationProp<RootStackParamList>, 'navigate'>,
  creatorId: string,
) {
  try {
    const { creators } = await accountService.discoveryCreators(creatorId);
    const discoveryCreator = creators.find(creator => creator.id === creatorId);
    if (discoveryCreator) {
      navigation.navigate('CreatorProfile', { creatorId, discoveryCreator });
      return;
    }
    Alert.alert('Creator profile unavailable');
  } catch {
    Alert.alert('Couldn’t open the profile', 'Please try again.');
  }
}
