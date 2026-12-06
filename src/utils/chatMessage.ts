import { ChatMessage } from '../types';

export function normalizeChatMessage(raw: Partial<ChatMessage> & { id: string }): ChatMessage {
  if (raw.kind === 'image' && raw.imageUri) {
    return {
      id: raw.id,
      fromMe: raw.fromMe ?? false,
      sentAt: raw.sentAt ?? new Date().toISOString(),
      kind: 'image',
      imageUri: raw.imageUri,
    };
  }
  return {
    id: raw.id,
    fromMe: raw.fromMe ?? false,
    sentAt: raw.sentAt ?? new Date().toISOString(),
    kind: 'text',
    body: raw.body ?? '',
  };
}

export function isPhotoMessage(message: ChatMessage): boolean {
  return message.kind === 'image' && !!message.imageUri;
}