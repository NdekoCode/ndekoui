'use client';

import { useRef, useState } from 'react';

import {
  BrushIcon,
  EraserIcon,
  EyeIcon,
  UndoIcon,
} from '@/registry/ndeko/lib/icons';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';
import { Spinner } from '@/registry/ndeko/ui/spinner';

import { HINT, PanelCard, useDelay } from './_parts/panel';

const COLUMNS = 24;

const ROWS = 16;

const CELLS = Array.from({ length: COLUMNS * ROWS }, (_, index) => index);

const WORK_MS = 1_100;

const STAGE =
  'focus-visible:ring-ring/40 relative grid aspect-[3/2] w-full cursor-crosshair touch-none grid-cols-[repeat(24,minmax(0,1fr))] grid-rows-[repeat(16,minmax(0,1fr))] overflow-hidden rounded-lg outline-none select-none focus-visible:ring-[3px]';

const CELL =
  'pointer-events-none relative transition-[background-color] duration-300';

const SKY = 'color-mix(in oklab, var(--series-2) 22%, var(--card))';

const CLOUD = 'color-mix(in oklab, var(--series-2) 6%, var(--card))';

const FIELD = 'color-mix(in oklab, var(--series-3) 42%, var(--card))';

const FIELD_DARK = 'color-mix(in oklab, var(--series-3) 62%, var(--card))';

const WALL = 'color-mix(in oklab, var(--series-4) 38%, var(--card))';

const ROOF = 'color-mix(in oklab, var(--series-5) 72%, var(--card))';

const WATER = 'color-mix(in oklab, var(--series-2) 58%, var(--card))';

const FLOWER = 'color-mix(in oklab, var(--series-4) 80%, var(--card))';

type Fill = 'erase' | 'water' | 'flowers';

const FILLS: Segment<Fill>[] = [
  { value: 'erase', label: 'Remove it' },
  { value: 'water', label: 'Add water' },
  { value: 'flowers', label: 'Add flowers' },
];

type BrushSize = 'small' | 'medium' | 'large';

const SIZES: Segment<BrushSize>[] = [
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' },
];

const REACHES: Record<BrushSize, number> = { small: 0, medium: 1, large: 2 };

type Mask = boolean[];

type Patch = (Fill | null)[];

const NO_MASK: Mask = CELLS.map(() => false);

const NO_PATCH: Patch = CELLS.map(() => null);

const START_CURSOR = 5 * COLUMNS + 16;

function columnOf(cell: number) {
  return cell % COLUMNS;
}

function rowOf(cell: number) {
  return Math.floor(cell / COLUMNS);
}

function isBetween(value: number, least: number, most: number) {
  return value >= least && value <= most;
}

function backgroundAt(column: number, row: number) {
  if (row < 9) {
    return SKY;
  }
  const isTuft = (column * 5 + row * 3) % 7 === 0;
  if (isTuft) {
    return FIELD_DARK;
  }
  return FIELD;
}

function isRoof(column: number, row: number) {
  const reach = row - 3;
  const distance = Math.abs(column - 16);
  return isBetween(row, 4, 6) && distance <= reach;
}

function isWall(column: number, row: number) {
  return isBetween(column, 14, 18) && isBetween(row, 7, 11);
}

function isCloud(column: number, row: number) {
  const isBase = row === 3 && isBetween(column, 3, 8);
  const isTop = row === 2 && isBetween(column, 4, 6);
  return isBase || isTop;
}

function sceneAt(column: number, row: number) {
  if (isRoof(column, row)) {
    return ROOF;
  }
  if (isWall(column, row)) {
    return WALL;
  }
  if (isCloud(column, row)) {
    return CLOUD;
  }
  return backgroundAt(column, row);
}

function filledAt(fill: Fill, column: number, row: number) {
  if (fill === 'water') {
    return WATER;
  }
  const isFlower = (column * 3 + row * 5) % 4 === 0;
  if (fill === 'flowers' && isFlower) {
    return FLOWER;
  }
  return backgroundAt(column, row);
}

function colorAt(cell: number, fill: Fill | null) {
  const column = columnOf(cell);
  const row = rowOf(cell);
  if (fill === null) {
    return sceneAt(column, row);
  }
  return filledAt(fill, column, row);
}

function placeOn(offset: number, length: number, count: number) {
  const place = Math.floor((offset / length) * count);
  return Math.min(Math.max(place, 0), count - 1);
}

function cellUnder(event: React.PointerEvent) {
  const box = event.currentTarget.getBoundingClientRect();
  const column = placeOn(event.clientX - box.left, box.width, COLUMNS);
  const row = placeOn(event.clientY - box.top, box.height, ROWS);
  return row * COLUMNS + column;
}

function isWithin(cell: number, center: number, reach: number) {
  const across = Math.abs(columnOf(cell) - columnOf(center));
  const down = Math.abs(rowOf(cell) - rowOf(center));
  return Math.max(across, down) <= reach;
}

function strokeBetween(from: number, to: number) {
  const across = columnOf(to) - columnOf(from);
  const down = rowOf(to) - rowOf(from);
  const steps = Math.max(Math.abs(across), Math.abs(down), 1);
  return Array.from({ length: steps }, (_, index) => {
    const share = (index + 1) / steps;
    const column = Math.round(columnOf(from) + across * share);
    const row = Math.round(rowOf(from) + down * share);
    return row * COLUMNS + column;
  });
}

function movedTo(cursor: number, key: string) {
  const column = columnOf(cursor);
  const row = rowOf(cursor);
  switch (key) {
    case 'ArrowLeft':
      return row * COLUMNS + Math.max(column - 1, 0);
    case 'ArrowRight':
      return row * COLUMNS + Math.min(column + 1, COLUMNS - 1);
    case 'ArrowUp':
      return Math.max(row - 1, 0) * COLUMNS + column;
    case 'ArrowDown':
      return Math.min(row + 1, ROWS - 1) * COLUMNS + column;
    default:
      return null;
  }
}

function maskLineOf(count: number) {
  if (count === 0) {
    return 'Paint over the part to change.';
  }
  const squares = countOf(count, 'square');
  return `${squares} selected`;
}

function shownPatchOf(patch: Patch, showsOriginal: boolean) {
  if (showsOriginal) {
    return NO_PATCH;
  }
  return patch;
}

function toolVariantOf(isOn: boolean) {
  if (isOn) {
    return 'secondary';
  }
  return 'ghost';
}

export default function AiStudio08() {
  const [mask, setMask] = useState(NO_MASK);
  const [patch, setPatch] = useState(NO_PATCH);
  const [past, setPast] = useState<Patch[]>([]);
  const [fill, setFill] = useState<Fill>('erase');
  const [size, setSize] = useState<BrushSize>('medium');
  const [isPainting, setIsPainting] = useState(true);
  const [isWorking, setIsWorking] = useState(false);
  const [showsOriginal, setShowsOriginal] = useState(false);
  const [cursor, setCursor] = useState(START_CURSOR);
  const [hasKeys, setHasKeys] = useState(false);
  const [notice, setNotice] = useState('');
  const lastCellRef = useRef<number | null>(null);
  const shownPatch = shownPatchOf(patch, showsOriginal);
  const masked = mask.filter(Boolean).length;
  const hasPast = past.length > 0;
  const hasMask = masked > 0;

  useDelay(isWorking, WORK_MS, () => {
    const next = patch.map((current, cell) => {
      if (mask[cell]) {
        return fill;
      }
      return current;
    });
    setPast([...past, patch]);
    setPatch(next);
    setMask(NO_MASK);
    setIsWorking(false);
    setNotice('The selected part was redrawn');
  });

  function brush(centers: number[]) {
    const reach = REACHES[size];
    setMask((current) =>
      current.map((isMasked, cell) => {
        const isNear = centers.some((center) => isWithin(cell, center, reach));
        if (isNear) {
          return isPainting;
        }
        return isMasked;
      })
    );
  }

  function startStroke(event: React.PointerEvent) {
    const cell = cellUnder(event);
    setHasKeys(false);
    lastCellRef.current = cell;
    if (isWorking) {
      return;
    }
    setCursor(cell);
    brush([cell]);
  }

  function continueStroke(event: React.PointerEvent) {
    const last = lastCellRef.current;
    if (last === null || isWorking) {
      return;
    }
    const cell = cellUnder(event);
    lastCellRef.current = cell;
    setCursor(cell);
    brush(strokeBetween(last, cell));
  }

  function endStroke() {
    lastCellRef.current = null;
  }

  function press(event: React.KeyboardEvent) {
    const isBrushKey = event.key === ' ' || event.key === 'Enter';
    if (isBrushKey) {
      event.preventDefault();
      if (!isWorking) {
        brush([cursor]);
      }
      return;
    }
    const next = movedTo(cursor, event.key);
    if (next === null) {
      return;
    }
    event.preventDefault();
    setHasKeys(true);
    setCursor(next);
  }

  function undo() {
    const last = past.at(-1);
    if (!last) {
      return;
    }
    setPatch(last);
    setPast(past.slice(0, -1));
    setShowsOriginal(false);
    setNotice('Last change undone');
  }

  function redraw() {
    setShowsOriginal(false);
    setIsWorking(true);
  }

  return (
    <PanelCard
      className='max-w-xl'
      title='Edit a part of the picture'
      hint='Only what you paint over is redrawn.'
      note='Simulated edit on a small drawn scene.'
      action={
        <Button variant='ghost' disabled={!hasPast || isWorking} onClick={undo}>
          <UndoIcon />
          Undo
        </Button>
      }
    >
      <div className='flex flex-wrap items-center gap-2'>
        <div role='group' aria-label='Tool' className='flex gap-1'>
          <Button
            size='sm'
            variant={toolVariantOf(isPainting)}
            aria-pressed={isPainting}
            onClick={() => setIsPainting(true)}
          >
            <BrushIcon />
            Paint
          </Button>
          <Button
            size='sm'
            variant={toolVariantOf(!isPainting)}
            aria-pressed={!isPainting}
            onClick={() => setIsPainting(false)}
          >
            <EraserIcon />
            Rub out
          </Button>
        </div>
        <Segments
          value={size}
          segments={SIZES}
          label='Brush size'
          onValueChange={setSize}
        />
      </div>
      <div className='relative'>
        <div
          role='application'
          tabIndex={0}
          aria-label='Picture of a house in a field. Use the arrow keys to move and Space to paint.'
          className={STAGE}
          onPointerDown={startStroke}
          onPointerMove={continueStroke}
          onPointerUp={endStroke}
          onPointerCancel={endStroke}
          onPointerLeave={endStroke}
          onBlur={() => setHasKeys(false)}
          onKeyDown={press}
        >
          {CELLS.map((cell) => {
            return (
              <span
                key={cell}
                aria-hidden='true'
                className={CELL}
                style={{ backgroundColor: colorAt(cell, shownPatch[cell]) }}
              >
                {mask[cell] && (
                  <span className='bg-primary/55 absolute inset-0' />
                )}
                {hasKeys && cursor === cell && (
                  <span className='ring-foreground absolute inset-0 z-10 rounded-[2px] ring-2' />
                )}
              </span>
            );
          })}
        </div>
        {isWorking && (
          <div className='bg-card/60 absolute inset-0 flex items-center justify-center rounded-lg transition-opacity duration-200 starting:opacity-0'>
            <Spinner label='Redrawing the selected part' />
          </div>
        )}
      </div>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <p className={HINT}>{maskLineOf(masked)}</p>
        <Button
          size='sm'
          variant='ghost'
          disabled={!hasPast}
          aria-pressed={showsOriginal}
          onClick={() => setShowsOriginal(!showsOriginal)}
        >
          <EyeIcon />
          {showsOriginal && 'Show the edit'}
          {!showsOriginal && 'Show the original'}
        </Button>
      </div>
      <div className='flex flex-wrap items-center gap-2'>
        <Segments
          value={fill}
          segments={FILLS}
          label='What to draw instead'
          onValueChange={setFill}
        />
        <Button
          className='ms-auto'
          disabled={!hasMask || isWorking}
          focusableWhenDisabled
          onClick={redraw}
        >
          Redraw selection
        </Button>
      </div>
      <LiveRegion message={notice} />
    </PanelCard>
  );
}
