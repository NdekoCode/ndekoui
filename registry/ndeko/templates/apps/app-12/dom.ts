'use client';

import { useEffect, useRef } from 'react';

import { useTimeouts } from '@/registry/ndeko/hooks/use-timeouts';

// NOTE: the wait lets a menu or a sheet finish closing and give its focus back.
const LANDING_WAIT_MS = 250;

function isReachable(element: HTMLElement) {
  const hasBox = element.offsetWidth > 0;
  const isOff = element.matches(':disabled');
  const isBehind = element.closest('[inert]') !== null;
  const isUsable = !isOff && !isBehind;
  return hasBox && isUsable;
}

function isFocusKept() {
  const active = document.activeElement;
  if (!(active instanceof HTMLElement)) {
    return false;
  }
  const isNowhere = active === document.body;
  return !isNowhere && isReachable(active);
}

function landOn(landings: string[]) {
  if (isFocusKept()) {
    return;
  }
  const selectors = [...landings, 'main'];
  const found = selectors.map((selector) =>
    document.querySelector<HTMLElement>(selector)
  );
  const targets = found.filter((element) => element !== null);
  const target = targets.find(isReachable);
  const preventScroll = target?.matches('main') ?? false;
  target?.focus({ preventScroll });
}

export function useKeptFocus<Place>(
  place: Place,
  landingsOf: (before: Place, now: Place) => string[]
) {
  const { schedule } = useTimeouts();
  const latest = useRef(place);
  const last = useRef(place);

  useEffect(() => {
    latest.current = place;
  });

  function land() {
    const before = last.current;
    const now = latest.current;
    last.current = now;
    landOn(landingsOf(before, now));
  }

  return () => schedule(land, LANDING_WAIT_MS);
}
