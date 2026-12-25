'use client';

import type { RefObject } from 'react';

import { useTimeouts } from '@/registry/ndeko/hooks/use-timeouts';

// NOTE: long enough for a menu or a sheet to finish closing and give its focus back.
const LANDING_MS = 250;

function isReachable(element: Element) {
  const hasBox = element.getClientRects().length > 0;
  const isOff = element.matches(':disabled');
  const isBehind = element.closest('[inert]') !== null;
  const isUsable = !isOff && !isBehind;
  return hasBox && isUsable;
}

function landOn(main: HTMLElement | null) {
  const active = document.activeElement ?? document.body;
  const isNowhere = active === document.body;
  const isKept = !isNowhere && isReachable(active);
  if (!isKept) {
    main?.focus({ preventScroll: true });
  }
}

export function useKeptFocus(mainRef: RefObject<HTMLElement | null>) {
  const { schedule } = useTimeouts();

  return function keepFocus() {
    schedule(() => landOn(mainRef.current), LANDING_MS);
  };
}
