'use client';

import { useCallback, useState } from 'react';

import { firstStudio, type Studio } from './model';

export type Store = {
  studio: Studio;
  act: (change: (studio: Studio) => Studio) => void;
};

export function useStore(): Store {
  const [studio, setStudio] = useState(firstStudio);

  const act = useCallback((change: (studio: Studio) => Studio) => {
    setStudio(change);
  }, []);

  return { studio, act };
}
