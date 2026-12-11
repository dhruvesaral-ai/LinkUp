import { authService } from './auth.service';
import type { CallMediaMode } from '../navigation/types';

export type Call = {
  id: string;
  callerId: string;
  calleeId: string;
  status: 'RINGING' | 'ACCEPTED' | 'DECLINED' | 'ENDED';
  expiresAt: string;
  media?: 'VOICE' | 'VIDEO';
  rateCoins?: number | null;
  chargedMinutes?: number;
  connectedAt?: string | null;
  endedAt?: string | null;
  paidThroughAt?: string | null;
  authorizedUntil?: string;
  serverTime?: string;
  endReason?: string | null;
  caller?: { displayName: string | null; avatarUrl: string | null };
};

export type CallHistoryRecord = {
  id: string;
  media: 'VOICE' | 'VIDEO';
  direction: 'incoming' | 'outgoing';
  status: 'Completed' | 'Missed' | 'Declined' | 'Cancelled';
  createdAt: string;
  durationSeconds: number | null;
  coinsSpent?: number | null;
  peer: {
    id: string;
    displayName: string | null;
    avatarUrl: string | null;
    isCreator: boolean;
    isOnline: boolean;
    isVerified: boolean;
  };
};

const callsPath = '/api/voice-calls';

export class VoiceCallService {
  listHistory(cursor?: string) {
    const query = cursor ? `?cursor=${encodeURIComponent(cursor)}` : '';
    return authService.http.get<{
      calls: CallHistoryRecord[];
      nextCursor: string | null;
    }>(`${callsPath}/history${query}`);
  }

  listIncoming() {
    return authService.http.get<{ calls: Call[] }>(
      `${callsPath}/incoming?includeVideo=true`,
    );
  }

  invite(calleeId: string, mode: CallMediaMode = 'voice') {
    const path = mode === 'video' ? `${callsPath}/video` : callsPath;
    return authService.http.post<{ call: Call }>(path, { calleeId });
  }

  getCall(id: string) {
    return authService.http.get<{ call: Call }>(
      `${callsPath}/${encodeURIComponent(id)}`,
    );
  }

  updateCall(id: string, action: 'accept' | 'decline' | 'end') {
    return authService.http.post<{ call: Call }>(
      `${callsPath}/${encodeURIComponent(id)}/${action}`,
    );
  }

  getToken(id: string) {
    return authService.http.post<{
      appId: string;
      channel: string;
      uid: number;
      token: string;
      expiresInSeconds: number;
      authorizedUntil?: string;
    }>(`${callsPath}/${encodeURIComponent(id)}/token`);
  }

  reportPresence(id: string, connected: boolean) {
    return authService.http.post<{ call: Call }>(
      `${callsPath}/${encodeURIComponent(id)}/presence`,
      { connected },
    );
  }
}

export const voiceCallService = new VoiceCallService();
