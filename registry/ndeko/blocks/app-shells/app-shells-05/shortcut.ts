'use client';

import { useEffect, useEffectEvent } from 'react';

function isSearchShortcut(event: KeyboardEvent) {
  const isKey = event.key.toLowerCase() === 'k';
  const hasCommand = event.metaKey || event.ctrlKey;
  return isKey && hasCommand;
}

export function useSearchShortcut(onPress: () => void) {
  const press = useEffectEvent((event: KeyboardEvent) => {
    if (!isSearchShortcut(event)) {
      return;
    }
    event.preventDefault();
    onPress();
  });

  useEffect(() => {
    const follow = (event: KeyboardEvent) => press(event);
    document.addEventListener('keydown', follow);
    return () => document.removeEventListener('keydown', follow);
  }, []);
}
