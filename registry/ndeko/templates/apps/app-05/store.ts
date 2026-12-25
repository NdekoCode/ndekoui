'use client';

import { useCallback, useRef, useState } from 'react';

import { firstAgenda, type Agenda } from './model';

export type Store = {
  agenda: Agenda;
  act: (change: (agenda: Agenda) => Agenda) => void;
  /** The agenda as the last change left it, for a handler that runs before the next render. */
  peek: () => Agenda;
};

export function useStore(): Store {
  const [agenda, setAgenda] = useState(firstAgenda);
  const latest = useRef(agenda);

  const act = useCallback((change: (agenda: Agenda) => Agenda) => {
    const next = change(latest.current);
    latest.current = next;
    setAgenda(next);
  }, []);

  const peek = useCallback(() => latest.current, []);

  return { agenda, act, peek };
}
