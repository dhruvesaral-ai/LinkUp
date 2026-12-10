import {
  errorCodes,
  isErrorWithCode,
  pick,
  types,
} from '@react-native-documents/picker';
import { accountService } from '../services/account.service';

export async function pickAndUploadCreatorVoice() {
  try {
    const [file] = await pick({ type: [types.audio] });
    if (
      !file.hasRequestedType ||
      (file.size !== null && file.size > 4 * 1024 * 1024)
    ) {
      throw new Error('Choose an MP3 or M4A voice sample up to 4 MiB.');
    }
    return accountService.uploadCreatorVoice({
      uri: file.uri,
      name: file.name ?? 'voice-sample',
      type: file.type ?? 'application/octet-stream',
    });
  } catch (error) {
    if (isErrorWithCode(error) && error.code === errorCodes.OPERATION_CANCELED)
      return undefined;
    throw error;
  }
}
