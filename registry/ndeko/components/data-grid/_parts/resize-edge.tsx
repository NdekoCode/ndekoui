'use client';

import { motion, type PanInfo } from 'motion/react';
import { useRef, useState } from 'react';

const MIN_WIDTH = 88;

const MAX_WIDTH = 360;

const KEY_OFFSET: Record<string, number> = {
  ArrowLeft: -16,
  ArrowRight: 16,
};

const EDGE =
  'before:bg-border hover:before:bg-foreground/30 focus-visible:before:bg-primary data-resizing:before:bg-primary absolute inset-y-0 -right-2 z-10 flex w-4 cursor-col-resize touch-none justify-center outline-none select-none before:absolute before:inset-y-2 before:w-(--hairline) before:transition-colors before:duration-150 focus-visible:before:w-0.5';

export function clampedWidth(width: number) {
  return Math.min(Math.max(width, MIN_WIDTH), MAX_WIDTH);
}

type ResizeEdgeProps = {
  width: number;
  label: string;
  onResize: (width: number) => void;
  /** Asked by a double click or Enter: the column takes the width of its content. */
  onFit: () => void;
};

export function ResizeEdge({ width, label, onResize, onFit }: ResizeEdgeProps) {
  const startWidth = useRef(width);
  const [isResizing, setIsResizing] = useState(false);

  function resizeFrom(start: number, offset: number) {
    const wanted = Math.round(start + offset);
    onResize(clampedWidth(wanted));
  }

  function start() {
    startWidth.current = width;
    setIsResizing(true);
  }

  function follow(_event: PointerEvent, info: PanInfo) {
    resizeFrom(startWidth.current, info.offset.x);
  }

  function pressKey(event: React.KeyboardEvent) {
    if (event.key === 'Enter') {
      onFit();
      return;
    }
    const offset = KEY_OFFSET[event.key];
    if (offset === undefined) {
      return;
    }
    event.preventDefault();
    resizeFrom(width, offset);
  }

  return (
    <motion.div
      role='separator'
      tabIndex={0}
      aria-label={label}
      aria-orientation='vertical'
      aria-valuenow={width}
      aria-valuemin={MIN_WIDTH}
      aria-valuemax={MAX_WIDTH}
      data-resizing={isResizing || undefined}
      onPanStart={start}
      onPan={follow}
      onPanEnd={() => setIsResizing(false)}
      onDoubleClick={onFit}
      onKeyDown={pressKey}
      className={EDGE}
    />
  );
}
