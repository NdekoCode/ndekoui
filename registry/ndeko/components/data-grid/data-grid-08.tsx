'use client';

import { useRef, useState } from 'react';

import { ArrowDownIcon, ArrowUpIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { Input } from '@/registry/ndeko/ui/input';

import { GRID_CARD, HINT, TOOLBAR } from './_parts/cells';
import { groupedDigits } from './_parts/orders';

const TOTAL = 10000;

const ROW_HEIGHT = 36;

const VIEW_HEIGHT = 360;

const SPARE_ROWS = 6;

const GRID =
  'grid grid-cols-[4.5rem_minmax(8rem,1fr)_7rem_6rem_5.5rem] items-center gap-3 px-3 min-w-xl';

const LINE =
  'hairline-b border-border hover:bg-foreground/[0.025] absolute inset-x-0 text-[13px] transition-colors duration-150 data-marked:bg-primary/[0.08]';

const PLACES = [
  'Harbor Row',
  'Mill Bridge',
  'Pinecrest',
  'Saltmarsh',
  'Windmill Yard',
];

const ROWS_IN_VIEW = Math.ceil(VIEW_HEIGHT / ROW_HEIGHT);

const KINDS = [
  { label: 'Received', variant: 'success' },
  { label: 'Moved', variant: 'info' },
  { label: 'Counted', variant: 'secondary' },
  { label: 'Sent', variant: 'outline' },
] as const;

function movementAt(index: number) {
  const mixed = index * 7919 + 104_729;
  return {
    place: PLACES[mixed % PLACES.length],
    kind: KINDS[Math.floor(mixed / 11) % KINDS.length],
    units: (Math.floor(mixed / 13) % 240) + 1,
    minutes: Math.floor(mixed / 17) % 1440,
  };
}

function twoDigits(value: number) {
  return String(value).padStart(2, '0');
}

function clockOf(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return `${twoDigits(hours)}:${twoDigits(rest)}`;
}

function firstRowAt(scrollTop: number) {
  const row = Math.floor(scrollTop / ROW_HEIGHT);
  return Math.min(Math.max(row, 0), TOTAL - 1);
}

/** The rows on screen and a few spare ones on each side: the page holds nothing else. */
function drawnRowsOf(first: number) {
  const start = Math.max(first - SPARE_ROWS, 0);
  const end = Math.min(first + ROWS_IN_VIEW + SPARE_ROWS, TOTAL);
  return Array.from({ length: end - start }, (_, offset) => start + offset);
}

function placeTextOf(first: number) {
  const last = Math.min(first + ROWS_IN_VIEW, TOTAL);
  return `${groupedDigits(first + 1)} to ${groupedDigits(last)} of ${groupedDigits(TOTAL)}`;
}

function wantedRowOf(text: string) {
  const number = Number(text.replace(/\D/g, ''));
  const isKnown = number >= 1 && number <= TOTAL;
  if (!isKnown) {
    return null;
  }
  return number - 1;
}

function MovementRow({
  index,
  isMarked,
}: {
  index: number;
  isMarked: boolean;
}) {
  const { place, kind, units, minutes } = movementAt(index);

  return (
    <div
      role='row'
      aria-rowindex={index + 2}
      data-marked={isMarked || undefined}
      style={{ top: index * ROW_HEIGHT, height: ROW_HEIGHT }}
      className={cn(GRID, LINE)}
    >
      <span role='cell' className='text-muted-foreground tabular-nums'>
        {groupedDigits(index + 1)}
      </span>
      <span role='cell' className='truncate font-medium'>
        {place}
      </span>
      <span role='cell'>
        <Badge variant={kind.variant}>{kind.label}</Badge>
      </span>
      <span role='cell' className='text-right tabular-nums'>
        {units}
      </span>
      <span
        role='cell'
        className='text-muted-foreground text-right tabular-nums'
      >
        {clockOf(minutes)}
      </span>
    </div>
  );
}

export default function DataGrid08() {
  const frameRef = useRef<HTMLDivElement>(null);
  const [first, setFirst] = useState(0);
  const [wanted, setWanted] = useState('');
  const [marked, setMarked] = useState<number | null>(null);
  const wantedRow = wantedRowOf(wanted);
  const isWrong = wanted.trim() !== '' && wantedRow === null;
  const rows = drawnRowsOf(first);

  function goTo(index: number) {
    frameRef.current?.scrollTo({
      top: index * ROW_HEIGHT,
      behavior: 'instant',
    });
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (wantedRow === null) {
      return;
    }
    setMarked(wantedRow);
    goTo(wantedRow);
  }

  return (
    <section
      aria-label='Stock movements'
      className={cn(GRID_CARD, 'max-w-3xl')}
    >
      <div className={TOOLBAR}>
        <h3 className='text-sm font-medium'>Movements</h3>
        <p className={cn(HINT, 'tabular-nums')}>{placeTextOf(first)}</p>
        <form
          className='ml-auto flex items-center gap-1'
          noValidate
          onSubmit={submit}
        >
          <Input
            className='h-7 w-28 text-xs md:text-xs'
            inputMode='numeric'
            placeholder='Go to row'
            aria-label='Row number, from 1 to 10,000'
            aria-invalid={isWrong}
            value={wanted}
            onValueChange={setWanted}
          />
          <Button
            type='button'
            variant='ghost'
            size='icon-sm'
            aria-label='First row'
            onClick={() => goTo(0)}
          >
            <ArrowUpIcon />
          </Button>
          <Button
            type='button'
            variant='ghost'
            size='icon-sm'
            aria-label='Last row'
            onClick={() => goTo(TOTAL - 1)}
          >
            <ArrowDownIcon />
          </Button>
        </form>
      </div>
      <div
        ref={frameRef}
        role='table'
        aria-label='Movements'
        aria-rowcount={TOTAL + 1}
        tabIndex={0}
        style={{ height: VIEW_HEIGHT + ROW_HEIGHT }}
        className='hairline-t border-border focus-visible:inset-ring-ring/40 relative overflow-auto overscroll-contain outline-none focus-visible:inset-ring-2'
        onScroll={(event) =>
          setFirst(firstRowAt(event.currentTarget.scrollTop))
        }
      >
        <div
          role='row'
          style={{ height: ROW_HEIGHT }}
          className={cn(
            GRID,
            'bg-card hairline-b border-border text-muted-foreground sticky top-0 z-10 text-xs font-medium'
          )}
        >
          <span role='columnheader'>Row</span>
          <span role='columnheader'>Depot</span>
          <span role='columnheader'>Kind</span>
          <span role='columnheader' className='text-right'>
            Units
          </span>
          <span role='columnheader' className='text-right'>
            Time
          </span>
        </div>
        <div
          role='rowgroup'
          className='relative min-w-xl'
          style={{ height: TOTAL * ROW_HEIGHT }}
        >
          {rows.map((index) => (
            <MovementRow
              key={index}
              index={index}
              isMarked={marked === index}
            />
          ))}
        </div>
      </div>
      <p
        className={cn(HINT, 'hairline-t border-border px-3 py-2 tabular-nums')}
      >
        {`${rows.length} rows in the page`}
      </p>
    </section>
  );
}
