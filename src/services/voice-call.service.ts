import { authService } from './auth.service';

export type Call = {
  id: string;
  callerId: string;
  calleeId: string;
  status: 'RINGING' | 'ACCEPTED' | 'DECLINED' | 'ENDED';
  expiresAt: string;
  caller?: { displayName: string | null; avatarUrl: string | null };
};

const callsPath = '/api/voice-calls';

export class VoiceCallService {
  listIncoming() {
    return authService.http.get<{ calls: Call[] }>(`${callsPath}/incoming`);
  }

  invite(calleeId: string) {
    return authService.http.post<{ call: Call }>(callsPath, { calleeId });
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
    }>(`${callsPath}/${encodeURIComponent(id)}/token`);
  }
}

export const voiceCallService = new VoiceCallService();
