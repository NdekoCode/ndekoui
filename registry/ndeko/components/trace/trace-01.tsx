'use client';

import { useId, useState } from 'react';

import { ChevronRightIcon, CircleAlertIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Badge } from '@/registry/ndeko/ui/badge';
import { focusOn } from '@/registry/ndeko/ui/page-moves';

import {
  BAR,
  CARD,
  FACT_NAME,
  FACT_VALUE,
  msTextOf,
  tabStopOf,
} from './_parts/looks';

type Span = {
  name: string;
  service: number;
  depth: number;
  start: number;
  length: number;
  hasFailed?: boolean;
  note: string;
};

type Folds = {
  closed: number[];
  lit: number;
};

const SERVICES = ['Shop', 'Stock', 'Payment', 'Mail'];

const SPANS: Span[] = [
  {
    name: 'Place the order',
    service: 0,
    depth: 0,
    start: 0,
    length: 1480,
    note: 'The whole request, from the button to the receipt.',
  },
  {
    name: 'Check the basket',
    service: 0,
    depth: 1,
    start: 20,
    length: 90,
    note: 'Three lines, all of them for sale today.',
  },
  {
    name: 'Reserve the loaves',
    service: 1,
    depth: 1,
    start: 120,
    length: 410,
    note: 'Forty rye loaves held for ten minutes.',
  },
  {
    name: 'Read the shelf',
    service: 1,
    depth: 2,
    start: 130,
    length: 120,
    note: 'One row read from the stock table.',
  },
  {
    name: 'Lock the row',
    service: 1,
    depth: 2,
    start: 260,
    length: 250,
    note: 'Waited 210 ms behind another order.',
  },
  {
    name: 'Take the payment',
    service: 2,
    depth: 1,
    start: 540,
    length: 780,
    note: 'Two attempts, the second one went through.',
  },
  {
    name: 'First attempt',
    service: 2,
    depth: 2,
    start: 550,
    length: 300,
    hasFailed: true,
    note: 'The bank did not answer within 300 ms.',
  },
  {
    name: 'Second attempt',
    service: 2,
    depth: 2,
    start: 870,
    length: 430,
    note: 'Accepted after 430 ms.',
  },
  {
    name: 'Send the receipt',
    service: 3,
    depth: 1,
    start: 1330,
    length: 130,
    note: 'Queued, the customer does not wait for it.',
  },
  {
    name: 'Draw the letter',
    service: 3,
    depth: 2,
    start: 1340,
    length: 80,
    note: 'One template, no picture.',
  },
];

const FIRST_FOLDS: Folds = { closed: [8], lit: 5 };

const TOTAL_MS = 1500;

const MARKS = [0, 500, 1000, 1500];

const INDENT_PX = 16;

const ROW =
  'group/row hover:bg-foreground/[0.03] focus-visible:inset-ring-ring/40 data-lit:bg-foreground/[0.05] grid h-9 cursor-pointer grid-cols-[minmax(9rem,2fr)_3fr] items-center gap-3 px-3 outline-none transition-colors duration-150 focus-visible:inset-ring-2';

const FOLD =
  'text-muted-foreground flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-sm [&_svg]:size-3.5 [&_svg]:transition-transform [&_svg]:duration-150';

const BLOCK = 'absolute inset-y-0 my-auto h-3 min-w-1 rounded-xs';

function hasInside(index: number) {
  const next = SPANS.at(index + 1);
  if (!next) {
    return false;
  }
  return next.depth > SPANS[index].depth;
}

function parentOf(index: number) {
  const { depth } = SPANS[index];
  const before = SPANS.slice(0, index);
  return before.findLastIndex((span) => span.depth < depth);
}

function shareOf(milliseconds: number) {
  const share = (milliseconds * 100) / TOTAL_MS;
  return `${share.toFixed(2)}%`;
}

function colorOf(service: number) {
  return `var(--series-${service + 1})`;
}

function blockStyleOf(span: Span) {
  return {
    left: shareOf(span.start),
    width: shareOf(span.length),
    background: colorOf(span.service),
  };
}

function ownTimeOf(index: number) {
  let own = SPANS[index].length;
  SPANS.forEach((span, child) => {
    if (parentOf(child) === index) {
      own -= span.length;
    }
  });
  return Math.max(own, 0);
}

function rowIdOf(base: string, index: number) {
  return `${base}-${index}`;
}

function isOpenIn(folds: Folds, index: number) {
  return !folds.closed.includes(index);
}

function isShownIn(folds: Folds, index: number) {
  let parent = parentOf(index);
  while (parent >= 0) {
    if (!isOpenIn(folds, parent)) {
      return false;
    }
    parent = parentOf(parent);
  }
  return true;
}

function rowsOf(folds: Folds) {
  const indexes = [...SPANS.keys()];
  return indexes.filter((index) => isShownIn(folds, index));
}

function toggledOf(folds: Folds, index: number): Folds {
  if (!isOpenIn(folds, index)) {
    const closed = folds.closed.filter((kept) => kept !== index);
    return { ...folds, closed };
  }
  const next = { ...folds, closed: [...folds.closed, index] };
  if (!isShownIn(next, next.lit)) {
    return { ...next, lit: index };
  }
  return next;
}

function steppedInOf(folds: Folds): Folds | null {
  const { lit } = folds;
  if (!hasInside(lit)) {
    return null;
  }
  if (!isOpenIn(folds, lit)) {
    return toggledOf(folds, lit);
  }
  return { ...folds, lit: lit + 1 };
}

function steppedOutOf(folds: Folds): Folds {
  const { lit } = folds;
  if (hasInside(lit) && isOpenIn(folds, lit)) {
    return toggledOf(folds, lit);
  }
  const parent = parentOf(lit);
  return { ...folds, lit: Math.max(parent, 0) };
}

function pressedOf(folds: Folds, key: string): Folds | null {
  const rows = rowsOf(folds);
  const place = rows.indexOf(folds.lit);
  const last = rows.length - 1;
  switch (key) {
    case 'ArrowDown':
      return { ...folds, lit: rows[Math.min(place + 1, last)] };
    case 'ArrowUp':
      return { ...folds, lit: rows[Math.max(place - 1, 0)] };
    case 'ArrowRight':
      return steppedInOf(folds);
    case 'ArrowLeft':
      return steppedOutOf(folds);
    case 'Home':
      return { ...folds, lit: rows[0] };
    case 'End':
      return { ...folds, lit: rows[last] };
    default:
      return null;
  }
}

function presentIf(isPresent: boolean) {
  if (isPresent) {
    return '';
  }
  return undefined;
}

function expandedOf(folds: Folds, index: number) {
  if (!hasInside(index)) {
    return undefined;
  }
  return isOpenIn(folds, index);
}

type SpanRowProps = {
  index: number;
  id: string;
  folds: Folds;
  onSelect: () => void;
  onToggle: () => void;
};

function SpanRow({ index, id, folds, onSelect, onToggle }: SpanRowProps) {
  const span = SPANS[index];
  const isLit = folds.lit === index;
  const isFolder = hasInside(index);

  const toggle = (event: React.MouseEvent) => {
    event.stopPropagation();
    onToggle();
  };

  return (
    <div
      role='treeitem'
      id={id}
      tabIndex={tabStopOf(isLit)}
      aria-level={span.depth + 1}
      aria-expanded={expandedOf(folds, index)}
      aria-selected={isLit}
      data-lit={presentIf(isLit)}
      className={ROW}
      onClick={onSelect}
    >
      <div
        className='flex min-w-0 items-center gap-1'
        style={{ paddingLeft: span.depth * INDENT_PX }}
      >
        {isFolder && (
          <span aria-hidden='true' className={FOLD} onClick={toggle}>
            <ChevronRightIcon className='in-aria-expanded:rotate-90' />
          </span>
        )}
        {!isFolder && <span className='size-5 shrink-0' />}
        <span className='truncate text-[13px]'>{span.name}</span>
        {span.hasFailed && (
          <CircleAlertIcon className='text-destructive-ink size-3.5 shrink-0' />
        )}
      </div>
      <div className='flex items-center gap-2'>
        <div className='relative h-full min-h-9 flex-1'>
          <span className={BLOCK} style={blockStyleOf(span)} />
        </div>
        <span className='text-muted-foreground w-14 shrink-0 text-right text-xs tabular-nums'>
          {msTextOf(span.length)}
        </span>
      </div>
    </div>
  );
}

export default function Trace01() {
  const [folds, setFolds] = useState(FIRST_FOLDS);
  const base = useId();
  const lit = SPANS[folds.lit];

  const pressKey = (event: React.KeyboardEvent) => {
    const next = pressedOf(folds, event.key);
    if (!next) {
      return;
    }
    event.preventDefault();
    setFolds(next);
    focusOn(rowIdOf(base, next.lit));
  };

  return (
    <section
      aria-label='One order, step by step'
      className={cn(CARD, 'max-w-4xl')}
    >
      <header className={BAR}>
        <h3 className='text-sm font-medium'>POST /orders</h3>
        <Badge variant='success'>201</Badge>
        <p className='text-muted-foreground text-xs tabular-nums'>
          1.48 s, illustrative
        </p>
        <ul aria-label='Services' className='ml-auto flex flex-wrap gap-3'>
          {SERVICES.map((name, service) => (
            <li
              key={name}
              className='text-muted-foreground flex items-center gap-1.5 text-xs'
            >
              <span
                className='size-2 rounded-full'
                style={{ background: colorOf(service) }}
              />
              {name}
            </li>
          ))}
        </ul>
      </header>
      <div
        aria-hidden='true'
        className='text-muted-foreground grid h-7 grid-cols-[minmax(9rem,2fr)_3fr] items-center gap-3 px-3 text-[11px] tabular-nums'
      >
        <span />
        <div className='relative mr-16 h-4'>
          {MARKS.map((mark) => (
            <span
              key={mark}
              className='absolute -translate-x-1/2 whitespace-nowrap first:translate-x-0 last:-translate-x-full max-sm:not-first:not-last:hidden'
              style={{ left: shareOf(mark) }}
            >
              {msTextOf(mark)}
            </span>
          ))}
        </div>
      </div>
      <div role='tree' aria-label='Spans' onKeyDown={pressKey}>
        {rowsOf(folds).map((index) => (
          <SpanRow
            key={index}
            index={index}
            id={rowIdOf(base, index)}
            folds={folds}
            onSelect={() => setFolds({ ...folds, lit: index })}
            onToggle={() => setFolds(toggledOf(folds, index))}
          />
        ))}
      </div>
      <div
        key={folds.lit}
        className='hairline-t border-border flex flex-col gap-3 p-4 transition-opacity duration-150 starting:opacity-0'
        aria-live='polite'
      >
        <div className='flex items-center gap-2'>
          <span
            className='size-2 rounded-full'
            style={{ background: colorOf(lit.service) }}
          />
          <h4 className='text-[13px] font-medium'>{lit.name}</h4>
          {lit.hasFailed && <Badge variant='destructive'>Failed</Badge>}
        </div>
        <p className='text-muted-foreground text-[13px]'>{lit.note}</p>
        <dl className='grid grid-cols-3 gap-3'>
          <div>
            <dt className={FACT_NAME}>Starts at</dt>
            <dd className={FACT_VALUE}>{msTextOf(lit.start)}</dd>
          </div>
          <div>
            <dt className={FACT_NAME}>Takes</dt>
            <dd className={FACT_VALUE}>{msTextOf(lit.length)}</dd>
          </div>
          <div>
            <dt className={FACT_NAME}>Of its own</dt>
            <dd className={FACT_VALUE}>{msTextOf(ownTimeOf(folds.lit))}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
