'use client';

import { useEffect, useRef } from 'react';

import { useTimeouts } from '@/registry/ndeko/hooks/use-timeouts';

const SETTLE_MS = 250;

function isReachable(element: HTMLElement) {
  const hasBox = element.offsetWidth > 0;
  const isOff = element.matches(':disabled');
  const isBehind = element.closest('[inert]') !== null;
  const isUsable = !isOff && !isBehind;
  return hasBox && isUsable;
}

function landOn(landings: readonly string[]) {
  const active = document.activeElement;
  const isSomewhere = active instanceof HTMLElement && active !== document.body;
  if (isSomewhere && isReachable(active)) {
    return;
  }
  const found = landings.map((selector) =>
    document.querySelector<HTMLElement>(selector)
  );
  const targets = found.filter((element) => element !== null);
  const target = targets.find(isReachable);
  const preventScroll = target?.matches('main') ?? false;
  target?.focus({ preventScroll });
}

// NOTE: `landingsOf` lists selectors to try, best first, for when an action removed the focused control.
export function useKeptFocus<Place>(
  place: Place,
  landingsOf: (before: Place, now: Place) => readonly string[]
) {
  const { schedule, clearAll } = useTimeouts();
  const current = useRef(place);
  const settled = useRef(place);

  useEffect(() => {
    current.current = place;
  });

  function settle() {
    const now = current.current;
    const landings = landingsOf(settled.current, now);
    settled.current = now;
    landOn([...landings, 'main']);
  }

  return function keepFocus() {
    clearAll();
    // NOTE: the wait lets a menu or a sheet finish closing and give its focus back.
    schedule(settle, SETTLE_MS);
  };
}

// NOTE: Waits for the next frame, so an element the same action just rendered can take the focus.
export function focusLater(selector: string) {
  requestAnimationFrame(() => {
    const target = document.querySelector<HTMLElement>(selector);
    target?.focus();
  });
}
