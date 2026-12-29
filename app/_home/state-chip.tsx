'use client';

import { useInView } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

import { usePrefersReducedMotion } from '@/registry/ndeko/hooks/use-prefers-reduced-motion';
import { StatusOrb, type StatusOrbTone } from '@/registry/ndeko/ui/status-orb';

/** The states a request goes through, in the order a person meets them. */
const TONES: StatusOrbTone[] = ['loading', 'warning', 'success', 'error'];

const SETTLED_TONE: StatusOrbTone = 'success';

const HOLD_MS = 2200;

function nextIndexOf(index: number) {
  const next = index + 1;
  return next % TONES.length;
}

function toneAt(index: number, isStill: boolean) {
  if (isStill) {
    return SETTLED_TONE;
  }
  return TONES[index];
}

/** A word of the home title in a pill, next to the status orb of the library running through its states. */
export function StateChip({ children }: { children: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref);
  const isStill = usePrefersReducedMotion() === true;
  const [index, setIndex] = useState(0);
  const isRunning = isInView && !isStill;

  useEffect(() => {
    if (!isRunning) {
      return;
    }
    const timer = setInterval(() => setIndex(nextIndexOf), HOLD_MS);
    return () => clearInterval(timer);
  }, [isRunning]);

  return (
    <span
      ref={ref}
      className='bg-foreground/[0.06] inline-flex items-center gap-[0.16em] rounded-full py-[0.05em] ps-[0.08em] pe-[0.3em] align-bottom'
    >
      <StatusOrb
        tone={toneAt(index, isStill)}
        className='size-[0.84em] p-[0.06em] [&_svg]:size-[0.42em]'
      />
      {children}
    </span>
  );
}
