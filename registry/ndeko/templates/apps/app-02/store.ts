'use client';

import { useState } from 'react';

import { firstNotebook, type Notebook } from './model';

export type Store = {
  notebook: Notebook;
  act: (change: (notebook: Notebook) => Notebook) => void;
};

export function useStore(): Store {
  const [notebook, act] = useState(firstNotebook);
  return { notebook, act };
}
