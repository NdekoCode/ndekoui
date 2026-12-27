import type { CSSProperties, Ref } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';

export type TimerRingSize = 'inline' | 'around';

const SIZE_CLASS: Record<TimerRingSize, string> = {
  inline: 'size-3.5',
  around: 'absolute inset-0 size-full',
};

const STROKE_WIDTH: Record<TimerRingSize, number> = {
  inline: 5,
  around: 2.5,
};

const VIEW = 36;

const CENTRE = VIEW / 2;

const ARC = [
  'stroke-current transition-[stroke-dashoffset] ease-linear',
  '[stroke-dashoffset:var(--ring-gap)] starting:[stroke-dashoffset:var(--ring-gap-from,var(--ring-gap))]',
].join(' ');

type ArcStyle = CSSProperties & {
  '--ring-gap': number;
  '--ring-gap-from'?: number;
};

function gapOf(share: number) {
  const bounded = Math.min(1, Math.max(0, share));
  return 1 - bounded;
}

function arcStyleOf(share: number, seconds: number, from?: number): ArcStyle {
  const style: ArcStyle = {
    '--ring-gap': gapOf(share),
    transitionDuration: `${seconds}s`,
  };
  if (from !== undefined) {
    style['--ring-gap-from'] = gapOf(from);
  }
  return style;
}

type TimerRingProps = {
  /** The part of the ring that is drawn, from 0 to 1. */
  share: number;
  /** The part drawn when the ring appears. It then runs to `share`. */
  from?: number;
  /** How long the ring takes to reach `share`. */
  seconds?: number;
  /** `inline` sits in a line of text, `around` fits the button that holds it. */
  size?: TimerRingSize;
  arcRef?: Ref<SVGCircleElement>;
  className?: string;
};

export function TimerRing({
  share,
  from,
  seconds = 0,
  size = 'inline',
  arcRef,
  className,
}: TimerRingProps) {
  const strokeWidth = STROKE_WIDTH[size];
  const radius = CENTRE - strokeWidth / 2;

  return (
    <svg
      aria-hidden='true'
      viewBox={`0 0 ${VIEW} ${VIEW}`}
      fill='none'
      strokeWidth={strokeWidth}
      className={cn(
        'pointer-events-none shrink-0 -rotate-90',
        SIZE_CLASS[size],
        className
      )}
    >
      <circle
        cx={CENTRE}
        cy={CENTRE}
        r={radius}
        className='stroke-current opacity-20'
      />
      <circle
        ref={arcRef}
        cx={CENTRE}
        cy={CENTRE}
        r={radius}
        pathLength={1}
        strokeDasharray={1}
        style={arcStyleOf(share, seconds, from)}
        className={ARC}
      />
    </svg>
  );
}
