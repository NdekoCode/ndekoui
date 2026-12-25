import type { CSSProperties } from 'react';

export const HOLES = [160, 100, 220];

function clamped(value: number, highest: number) {
  const raised = Math.max(0, value);
  return Math.min(raised, highest);
}

export function progressOf(position: number, duration: number) {
  if (duration <= 0) {
    return 0;
  }
  return clamped(position / duration, 1);
}

export function pageTurnOf(progress: number): CSSProperties {
  const width = Math.cos(Math.PI * progress);
  return {
    transform: `scaleX(${width.toFixed(3)})`,
    transformOrigin: '160px 90px',
  };
}

export function awlOf(progress: number): CSSProperties {
  const step = Math.min(progress * 3, 2.999);
  const index = Math.floor(step);
  const stroke = step - index;
  const depth = Math.sin(stroke * Math.PI) * 34;
  return {
    transform: `translate(${HOLES[index]}px, ${depth.toFixed(1)}px)`,
  };
}

export function hasHole(progress: number, index: number) {
  return progress * 3 > index + 0.5;
}

export function threadOf(progress: number): CSSProperties {
  const left = 1 - progress;
  return { strokeDasharray: 1, strokeDashoffset: left.toFixed(3) };
}

export function boardOf(progress: number): CSSProperties {
  const drop = Math.min(progress * 1.6, 1) * 44;
  return { transform: `translateY(${drop.toFixed(1)}px)` };
}

export function pagesOf(progress: number): CSSProperties {
  const squeeze = clamped(progress * 1.6 - 1, 0.6);
  const height = 1 - squeeze * 0.3;
  return {
    transform: `scaleY(${height.toFixed(3)})`,
    transformOrigin: '160px 150px',
  };
}
