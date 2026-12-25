'use client';

import { useRef, type KeyboardEvent, type PointerEvent } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';

const KEY_STEP = 16;

const COLUMN_HANDLE =
  'group/handle focus-visible:ring-ring/25 hidden w-3 shrink-0 cursor-col-resize touch-none items-center justify-center rounded-full outline-none focus-visible:ring-[3px] @4xl:flex';

const ROW_HANDLE =
  'group/handle focus-visible:ring-ring/25 hidden h-3 w-full shrink-0 cursor-row-resize touch-none items-center justify-center rounded-full outline-none focus-visible:ring-[3px] @4xl:flex';

const LINE =
  'bg-foreground/15 group-hover/handle:bg-foreground/35 group-active/handle:bg-primary rounded-full transition-colors duration-150';

type Edge = 'left' | 'right' | 'bottom';

type EdgeFacts = {
  orientation: 'vertical' | 'horizontal';
  handle: string;
  line: string;
  direction: 1 | -1;
  lessKey: string;
  moreKey: string;
};

const COLUMN = {
  orientation: 'vertical',
  handle: COLUMN_HANDLE,
  line: 'h-8 w-1',
  lessKey: 'ArrowLeft',
  moreKey: 'ArrowRight',
} as const;

const ROW = {
  orientation: 'horizontal',
  handle: ROW_HANDLE,
  line: 'h-1 w-8',
  lessKey: 'ArrowUp',
  moreKey: 'ArrowDown',
} as const;

const EDGES: Record<Edge, EdgeFacts> = {
  left: { ...COLUMN, direction: 1 },
  right: { ...COLUMN, direction: -1 },
  bottom: { ...ROW, direction: -1 },
};

export type Room = {
  first: number;
  least: number;
  most: number;
};

function boundedSize(room: Room, size: number) {
  const raised = Math.max(size, room.least);
  const bounded = Math.min(raised, room.most);
  return Math.round(bounded);
}

function sizeOfKey(key: string, edge: Edge, room: Room, size: number) {
  const { direction, lessKey, moreKey } = EDGES[edge];
  switch (key) {
    case 'Home':
      return room.least;
    case 'End':
      return room.most;
    case lessKey:
      return boundedSize(room, size - KEY_STEP * direction);
    case moreKey:
      return boundedSize(room, size + KEY_STEP * direction);
    default:
      return undefined;
  }
}

function placeOf(event: PointerEvent<HTMLElement>, edge: Edge) {
  if (edge === 'bottom') {
    return event.clientY;
  }
  return event.clientX;
}

// NOTE: the browser refuses the capture when the pointer is already gone; the drag then simply ends.
function capturePointer(event: PointerEvent<HTMLElement>) {
  try {
    event.currentTarget.setPointerCapture(event.pointerId);
  } catch {}
}

type Drag = {
  from: number;
  size: number;
};

type ResizeHandleProps = {
  label: string;
  edge: Edge;
  room: Room;
  size: number;
  onResize: (size: number) => void;
};

export function ResizeHandle({
  label,
  edge,
  room,
  size,
  onResize,
}: ResizeHandleProps) {
  const dragRef = useRef<Drag | null>(null);
  const { orientation, handle, line, direction } = EDGES[edge];

  function startDrag(event: PointerEvent<HTMLElement>) {
    capturePointer(event);
    dragRef.current = { from: placeOf(event, edge), size };
  }

  function follow(event: PointerEvent<HTMLElement>) {
    const drag = dragRef.current;
    if (!drag) {
      return;
    }
    const moved = placeOf(event, edge) - drag.from;
    onResize(boundedSize(room, drag.size + moved * direction));
  }

  function endDrag() {
    dragRef.current = null;
  }

  function pressKey(event: KeyboardEvent<HTMLElement>) {
    const next = sizeOfKey(event.key, edge, room, size);
    if (next === undefined) {
      return;
    }
    event.preventDefault();
    onResize(next);
  }

  return (
    <div
      role='separator'
      tabIndex={0}
      aria-label={label}
      aria-orientation={orientation}
      aria-valuemin={room.least}
      aria-valuemax={room.most}
      aria-valuenow={size}
      className={handle}
      onPointerDown={startDrag}
      onPointerMove={follow}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onDoubleClick={() => onResize(room.first)}
      onKeyDown={pressKey}
    >
      <span className={cn(LINE, line)} />
    </div>
  );
}
