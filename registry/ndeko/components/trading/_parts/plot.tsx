'use client';

import type { KeyboardEvent, PointerEvent, ReactNode } from 'react';

export const PLOT_WIDTH = 1000;

const PLOT =
  'focus-visible:ring-ring/25 relative w-full cursor-crosshair touch-pan-y rounded-md outline-none focus-visible:ring-[3px]';

export type Bounds = {
  min: number;
  max: number;
};

export function boundsOf(values: readonly number[]): Bounds {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(max - min, 0.01);
  const padding = span * 0.08;
  return { min: min - padding, max: max + padding };
}

export function topOf(bounds: Bounds, value: number, height: number) {
  const span = bounds.max - bounds.min;
  const share = (bounds.max - value) / span;
  return share * height;
}

export function leftShareOf(index: number, count: number) {
  const lastIndex = Math.max(count - 1, 1);
  return index / lastIndex;
}

export function lineOf(
  values: readonly number[],
  bounds: Bounds,
  height: number
) {
  const points = values.map((value, index) => {
    const x = leftShareOf(index, values.length) * PLOT_WIDTH;
    const y = topOf(bounds, value, height);
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  });
  return `M${points.join('L')}`;
}

function indexAt(event: PointerEvent<HTMLElement>, count: number) {
  const box = event.currentTarget.getBoundingClientRect();
  const share = (event.clientX - box.left) / box.width;
  const bounded = Math.min(Math.max(share, 0), 1);
  return Math.round(bounded * (count - 1));
}

function steppedOf(key: string, current: number, count: number) {
  const lastIndex = count - 1;
  switch (key) {
    case 'ArrowRight':
      return Math.min(current + 1, lastIndex);
    case 'ArrowLeft':
      return Math.max(current - 1, 0);
    case 'Home':
      return 0;
    case 'End':
      return lastIndex;
    default:
      return null;
  }
}

function percentLeftOf(leftShare: number) {
  const percent = leftShare * 100;
  return `${percent.toFixed(2)}%`;
}

type ReadPlotProps = {
  label: string;
  count: number;
  height: number;
  active: number | null;
  onActive: (index: number | null) => void;
  children: ReactNode;
};

export function ReadPlot({
  label,
  count,
  height,
  active,
  onActive,
  children,
}: ReadPlotProps) {
  const point = (event: PointerEvent<HTMLElement>) => {
    onActive(indexAt(event, count));
  };

  const leave = (event: PointerEvent) => {
    if (event.pointerType === 'mouse') {
      onActive(null);
    }
  };

  const pressKey = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      onActive(null);
      return;
    }
    const current = active ?? count - 1;
    const next = steppedOf(event.key, current, count);
    if (next === null) {
      return;
    }
    event.preventDefault();
    onActive(next);
  };

  return (
    <div
      role='group'
      tabIndex={0}
      aria-label={label}
      className={PLOT}
      style={{ height }}
      onPointerMove={point}
      onPointerDown={point}
      onPointerLeave={leave}
      onKeyDown={pressKey}
      onBlur={() => onActive(null)}
    >
      <div className='pointer-events-none absolute inset-0'>{children}</div>
      {active !== null && (
        <span
          aria-hidden='true'
          className='border-foreground/30 pointer-events-none absolute inset-y-0 border-l border-dashed'
          style={{ left: percentLeftOf(leftShareOf(active, count)) }}
        />
      )}
    </div>
  );
}

type PlotDotProps = {
  leftShare: number;
  top: number;
  color: string;
};

export function PlotDot({ leftShare, top, color }: PlotDotProps) {
  const left = percentLeftOf(leftShare);

  return (
    <span
      aria-hidden='true'
      className='ring-card absolute size-2.5 -translate-1/2 rounded-full ring-2'
      style={{ left, top, backgroundColor: color }}
    />
  );
}
