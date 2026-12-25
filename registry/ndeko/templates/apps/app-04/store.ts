'use client';

import { useCallback, useState } from 'react';

import { firstChat, type Chat } from './model';

export type Store = {
  chat: Chat;
  act: (change: (chat: Chat) => Chat) => void;
};

export function useStore(): Store {
  const [chat, setChat] = useState(firstChat);

  const act = useCallback((change: (chat: Chat) => Chat) => {
    setChat(change);
  }, []);

  return { chat, act };
}
