'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

function scrollBehaviorOf(prefersReducedMotion: boolean): ScrollBehavior {
  if (prefersReducedMotion) {
    return 'auto';
  }
  return 'smooth';
}

/**
 * Brings the page back to the top with a smooth scroll when another category opens. Going back or
 * forward in the history keeps the place the browser remembers.
 */
export function ScrollToTopOnChange() {
  const pathname = usePathname();
  const previousPathname = useRef(pathname);
  const isFromHistory = useRef(false);

  useEffect(() => {
    const markHistory = () => {
      isFromHistory.current = true;
    };
    window.addEventListener('popstate', markHistory);
    return () => window.removeEventListener('popstate', markHistory);
  }, []);

  useEffect(() => {
    const hasChanged = previousPathname.current !== pathname;
    previousPathname.current = pathname;
    const comesFromHistory = isFromHistory.current;
    isFromHistory.current = false;
    const opensAnAnchor = window.location.hash.length > 0;
    const keepsItsPlace = comesFromHistory || opensAnAnchor;
    if (!hasChanged || keepsItsPlace) {
      return;
    }
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    window.scrollTo({ top: 0, behavior: scrollBehaviorOf(query.matches) });
  }, [pathname]);

  return null;
}
