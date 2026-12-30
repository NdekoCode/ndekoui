'use client';

import { useInView } from 'motion/react';
import { useEffect, useState, type RefObject } from 'react';

import { usePrefersReducedMotion } from '@/registry/ndeko/hooks/use-prefers-reduced-motion';

/** The grey pill a title holds, sized on the text around it. */
export const TITLE_CHIP =
  'bg-foreground/[0.06] inline-flex items-center gap-[0.16em] rounded-full py-[0.05em] ps-[0.08em] pe-[0.3em] align-bottom';

/** The disc at the start of the pill. */
export const TITLE_CHIP_ORB = 'size-[0.84em] p-[0.06em] [&_svg]:size-[0.42em]';

const HOLD_MS = 2200;

/** Counts through the things a chip shows, while the chip is on screen and motion is welcome. */
export function useChipTurn(
  chipRef: RefObject<HTMLElement | null>,
  total: number
) {
  const isInView = useInView(chipRef);
  const isStill = usePrefersReducedMotion() === true;
  const [index, setIndex] = useState(0);
  const isRunning = isInView && !isStill;

  useEffect(() => {
    if (!isRunning) {
      return;
    }
    function showNext() {
      setIndex((current) => {
        const next = current + 1;
        return next % total;
      });
    }
    const timer = setInterval(showNext, HOLD_MS);
    return () => clearInterval(timer);
  }, [isRunning, total]);

  return { index, isStill };
}
