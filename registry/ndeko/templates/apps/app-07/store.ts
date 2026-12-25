'use client';

import { useState } from 'react';

import { FIRST_CABINET, type Cabinet } from './model';

export type Store = {
  cabinet: Cabinet;
  act: (change: (cabinet: Cabinet) => Cabinet) => void;
};

export function useStore(): Store {
  const [cabinet, act] = useState(FIRST_CABINET);
  return { cabinet, act };
}
