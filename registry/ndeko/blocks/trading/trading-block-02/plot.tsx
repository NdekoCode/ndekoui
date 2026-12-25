'use client';

import type { KeyboardEvent, PointerEvent, ReactNode } from 'react';

export const PLOT_WIDTH = 1000;

const PLOT =
  'focus-visible:ring-ring/25 relative w-full cursor-crosshair touch-pan-y rounded-md outline-none focus-visible:ring-[3px]';

type Bounds = {
  min: number;
  max: number;
};

export function boundsOf(values: readonly number[]): Bounds {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const padding = Math.max(max - min, 0.01) * 0.08;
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

export function linePathOf(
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

function leftOf(leftShare: number) {
  const left = leftShare * 100;
  return `${left.toFixed(2)}%`;
}

function indexUnder(event: PointerEvent<HTMLElement>, count: number) {
  const share = event.nativeEvent.offsetX / event.currentTarget.clientWidth;
  const raised = Math.max(share, 0);
  const bounded = Math.min(raised, 1);
  return Math.round(bounded * (count - 1));
}

function steppedOf(key: string, current: number, lastIndex: number) {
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
      return undefined;
  }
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
  const lastIndex = count - 1;

  function point(event: PointerEvent<HTMLElement>) {
    onActive(indexUnder(event, count));
  }

  function leave(event: PointerEvent<HTMLElement>) {
    if (event.pointerType === 'mouse') {
      onActive(null);
    }
  }

  function pressKey(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape') {
      onActive(null);
      return;
    }
    const next = steppedOf(event.key, active ?? lastIndex, lastIndex);
    if (next === undefined) {
      return;
    }
    event.preventDefault();
    onActive(next);
  }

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
          className='border-foreground/30 pointer-events-none absolute inset-y-0 left-0 border-l border-dashed'
          style={{ left: leftOf(leftShareOf(active, count)) }}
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
  return (
    <span
      aria-hidden='true'
      className='ring-card absolute size-2.5 -translate-1/2 rounded-full ring-2'
      style={{
        left: leftOf(leftShare),
        top: `${top.toFixed(1)}px`,
        backgroundColor: color,
      }}
    />
  );
}
