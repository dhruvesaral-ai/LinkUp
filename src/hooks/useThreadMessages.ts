import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { THREADS } from '../data/mock';
import { STORAGE_KEYS } from '../storage/keys';
import { ChatMessage } from '../types';
import { normalizeChatMessage } from '../utils/chatMessage';

async function loadSaved(): Promise<Record<string, ChatMessage[]>> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.threadMessages);
  return raw ? (JSON.parse(raw) as Record<string, ChatMessage[]>) : {};
}

export function useThreadMessages(chatId: string) {
  const seed = useMemo(() => THREADS[chatId] ?? [], [chatId]);
  const [messages, setMessages] = useState<ChatMessage[]>(seed);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    loadSaved().then(saved => {
      if (!active) {
        return;
      }
      const merged = saved[chatId];
      const list = merged?.length ? merged : seed;
      setMessages(list.map(m => normalizeChatMessage(m)));
      setReady(true);
    });
    return () => {
      active = false;
    };
  }, [chatId, seed]);

  const persist = useCallback(
    async (next: ChatMessage[]) => {
      const saved = await loadSaved();
      saved[chatId] = next;
      await AsyncStorage.setItem(
        STORAGE_KEYS.threadMessages,
        JSON.stringify(saved),
      );
    },
    [chatId],
  );

  const appendMessage = useCallback(
    async (message: ChatMessage): Promise<ChatMessage[]> => {
      let next: ChatMessage[] = [];
      setMessages(prev => {
        next = [...prev, message];
        return next;
      });
      await persist(next);
      return next;
    },
    [persist],
  );

  return { messages, setMessages, appendMessage, ready };
}