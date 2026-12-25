'use client';

import { useEffect, useEffectEvent } from 'react';

export function useAfter(
  isRunning: boolean,
  delayMs: number,
  finish: () => void
) {
  const onFinish = useEffectEvent(finish);

  useEffect(() => {
    if (!isRunning) {
      return;
    }
    const timer = setTimeout(() => onFinish(), delayMs);
    return () => clearTimeout(timer);
  }, [isRunning, delayMs]);
}
