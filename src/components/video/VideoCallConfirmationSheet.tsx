import React from 'react';
import type { DiscoverCreator } from '../../data/mockCreators';
import { VoiceCallConfirmationSheet } from '../voice/VoiceCallConfirmationSheet';

type Props = {
  visible: boolean;
  creator: DiscoverCreator;
  balance: number;
  onStartCall: () => void;
  onCancel: () => void;
};

/** Bottom sheet confirming video call rate, available balance, and connect-only billing. */
export function VideoCallConfirmationSheet(props: Props) {
  return <VoiceCallConfirmationSheet {...props} mode="video" />;
}
