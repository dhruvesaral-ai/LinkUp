import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Linking } from 'react-native';
import { SystemStateView } from '../../components/system/SystemStateView';
import { useToast } from '../../context/ToastContext';
import type { RootStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'SystemState'>;

export function SystemStateScreen({ navigation, route }: Props) {
  const { showToast } = useToast();
  const { kind, estimatedBackText } = route.params;

  const handleTryAgain = () => {
    showToast({
      variant: 'connection_restored',
      message: 'Connection verified.',
    });
    navigation.goBack();
  };

  return (
    <SystemStateView
      kind={kind}
      estimatedBackText={estimatedBackText}
      onBack={() => navigation.goBack()}
      onPrimary={() => {
        if (kind === 'required_update') {
          Linking.openURL('https://play.google.com/store').catch(() => {});
          return;
        }
        if (kind === 'profile_unavailable') {
          navigation.navigate('Main');
          return;
        }
        handleTryAgain();
      }}
      onSecondary={
        kind === 'server_unavailable'
          ? () => navigation.navigate('ContactSupport')
          : kind === 'sign_in_failed'
          ? () => navigation.navigate('Onboarding')
          : kind === 'error'
          ? () => navigation.goBack()
          : undefined
      }
      onTertiary={
        kind === 'sign_in_failed'
          ? () => navigation.navigate('ContactSupport')
          : undefined
      }
    />
  );
}
