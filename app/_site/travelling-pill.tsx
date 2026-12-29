'use client';

import { motion } from 'motion/react';

import { usePrefersReducedMotion } from '@/registry/ndeko/hooks/use-prefers-reduced-motion';
import { cn } from '@/registry/ndeko/lib/utils';

const TRAVEL = {
  type: 'spring',
  duration: 0.3,
  bounce: 0,
} as const;

const NO_TRAVEL = { duration: 0 } as const;

function travelOf(prefersReducedMotion: boolean | null) {
  if (prefersReducedMotion) {
    return NO_TRAVEL;
  }
  return TRAVEL;
}

type TravellingPillProps = {
  /** One id per row of links: the pill moves between the links that share it. */
  layoutId: string;
  className?: string;
};

/** The pill behind the lit link of a row. It travels from one link to the next. */
export function TravellingPill({ layoutId, className }: TravellingPillProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const travel = travelOf(prefersReducedMotion);

  return (
    <motion.span
      layoutId={layoutId}
      transition={travel}
      aria-hidden='true'
      className={cn(
        'bg-foreground/[0.06] absolute inset-0 rounded-full',
        className
      )}
    />
  );
}
