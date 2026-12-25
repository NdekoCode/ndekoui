'use client';

import { useEffect, useState } from 'react';

import {
  ArrowDownIcon,
  ArrowUpIcon,
  PauseIcon,
  PlayIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';
import { figureOf } from '@/registry/ndeko/ui/sparkline';

import { listingOf, Noise, tickedPriceOf } from './_parts/market';
import { Panel, SIMULATED } from './_parts/panel';

const LISTING = listingOf('SLTA');

const PRINT_MS = 800;

const KEPT = 80;

const SHOWN = 12;

const FIRST_PRINTS = 24;

const FIRST_SECOND = 52_338;

const BLOCK_SIZE = 1_000;

const LARGEST_SIZE = 2_400;

const COLUMNS =
  'grid grid-cols-[4.5rem_1fr_1fr] items-center gap-3 px-4 text-[13px]';

const PRINT_ROW =
  'relative isolate h-7 tabular-nums transition-[opacity,translate] duration-200 ease-(--ease-out-strong) starting:-translate-y-1 starting:opacity-0 motion-reduce:translate-y-0';

const SIZE_BAR =
  'absolute inset-y-1 right-4 -z-10 w-24 origin-right rounded-sm';

type Least = '0' | '100' | '1000';

const SIZE_SEGMENTS: readonly Segment<Least>[] = [
  { value: '0', label: 'All sizes' },
  { value: '100', label: '100+' },
  { value: '1000', label: '1,000+' },
];

type Print = {
  number: number;
  second: number;
  price: number;
  size: number;
  isBuy: boolean;
};

type Tape = {
  prints: readonly Print[];
  noiseState: number;
};

const BEFORE_FIRST: Print = {
  number: 0,
  second: FIRST_SECOND,
  price: LISTING.price,
  size: 0,
  isBuy: true,
};

function printedTapeOf(tape: Tape): Tape {
  const noise = new Noise(tape.noiseState);
  const last = tape.prints.at(0) ?? BEFORE_FIRST;
  const swing = noise.swing();
  const size = Math.ceil(noise.share() ** 3 * LARGEST_SIZE);
  const pause = 1 + Math.floor(noise.share() * 3);
  const print: Print = {
    number: last.number + 1,
    second: last.second + pause,
    price: tickedPriceOf(last.price, swing * 0.4),
    size,
    isBuy: swing >= 0,
  };
  const prints = [print, ...tape.prints].slice(0, KEPT);
  return { prints, noiseState: noise.state };
}

function firstTape() {
  let tape: Tape = { prints: [], noiseState: Noise.fromSeed(77).state };
  for (let count = 0; count < FIRST_PRINTS; count += 1) {
    tape = printedTapeOf(tape);
  }
  return tape;
}

function paddedOf(value: number) {
  return String(value).padStart(2, '0');
}

function clockOf(second: number) {
  const hours = Math.floor(second / 3600);
  const minutes = Math.floor((second % 3600) / 60);
  const seconds = second % 60;
  return [hours, minutes, seconds].map(paddedOf).join(':');
}

function shownPrintsOf(prints: readonly Print[], least: Least) {
  const smallest = Number(least);
  const heavy = prints.filter((print) => print.size >= smallest);
  return heavy.slice(0, SHOWN);
}

function barStyleOf(size: number) {
  const share = Math.min(Math.sqrt(size / LARGEST_SIZE), 1);
  return { transform: `scaleX(${share.toFixed(3)})` };
}

function pauseLabelOf(isRunning: boolean) {
  if (isRunning) {
    return 'Pause the tape';
  }
  return 'Resume the tape';
}

function statusOf(isRunning: boolean) {
  if (isRunning) {
    return 'Heavier figures are trades of 1,000 shares or more.';
  }
  return 'Paused. New trades wait until you resume.';
}

const BUY_LOOK = {
  word: 'Bought at',
  ink: 'text-success-foreground',
  bar: 'bg-success/15',
  Icon: ArrowUpIcon,
};

const SELL_LOOK = {
  word: 'Sold at',
  ink: 'text-destructive-ink',
  bar: 'bg-destructive/12',
  Icon: ArrowDownIcon,
};

function lookOf(print: Print) {
  if (print.isBuy) {
    return BUY_LOOK;
  }
  return SELL_LOOK;
}

function PrintRow({ print }: { print: Print }) {
  const { word, ink, bar, Icon } = lookOf(print);
  const isBlock = print.size >= BLOCK_SIZE;

  return (
    <li className={cn(COLUMNS, PRINT_ROW)}>
      <span className='text-muted-foreground text-xs'>
        {clockOf(print.second)}
      </span>
      <span className={cn('inline-flex items-center justify-end gap-1', ink)}>
        <span className='sr-only'>{word}</span>
        <Icon className='size-3' />
        {figureOf(print.price, 2)}
      </span>
      <span className={cn('text-end', isBlock && 'font-semibold')}>
        {figureOf(print.size, 0)}
      </span>
      <span
        aria-hidden='true'
        className={cn(SIZE_BAR, bar)}
        style={barStyleOf(print.size)}
      />
    </li>
  );
}

export default function Trading08() {
  const [isRunning, setIsRunning] = useState(true);
  const [tape, setTape] = useState(firstTape);
  const [least, setLeast] = useState<Least>('0');
  const prints = shownPrintsOf(tape.prints, least);

  useEffect(() => {
    if (!isRunning) {
      return;
    }
    const timer = setInterval(() => setTape(printedTapeOf), PRINT_MS);
    return () => clearInterval(timer);
  }, [isRunning]);

  return (
    <Panel
      title={`${LISTING.symbol} trades`}
      note={SIMULATED}
      className='max-w-sm'
      actions={
        <Button
          variant='ghost'
          size='icon-sm'
          aria-label={pauseLabelOf(isRunning)}
          onClick={() => setIsRunning(!isRunning)}
        >
          {isRunning && <PauseIcon />}
          {!isRunning && <PlayIcon />}
        </Button>
      }
    >
      <div className='px-4 pb-3'>
        <Segments
          value={least}
          segments={SIZE_SEGMENTS}
          label='Smallest trade shown'
          className='w-full'
          onValueChange={setLeast}
        />
      </div>
      <div
        aria-hidden='true'
        className={cn(COLUMNS, 'text-muted-foreground pb-1 text-xs')}
      >
        <span>Time</span>
        <span className='text-end'>Price</span>
        <span className='text-end'>Shares</span>
      </div>
      <ol className='flex h-[21rem] flex-col overflow-hidden'>
        {prints.length === 0 && (
          <li className='text-muted-foreground flex h-full items-center justify-center px-6 text-center text-[13px]'>
            No trade that large yet
          </li>
        )}
        {prints.map((print) => (
          <PrintRow key={print.number} print={print} />
        ))}
      </ol>
      <p className='text-muted-foreground px-4 py-3 text-xs'>
        {statusOf(isRunning)}
      </p>
    </Panel>
  );
}
