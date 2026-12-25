'use client';

import { Fragment, useState } from 'react';

import { Button } from '@/registry/ndeko/ui/button';
import {
  ResizableGroup,
  ResizableHandle,
  ResizablePanel,
  usePanels,
  type PanelLayout,
} from '@/registry/ndeko/ui/resizable';

const CARD =
  'bg-card hairline-ring ring-border flex w-full min-w-0 max-w-xl flex-col gap-4 rounded-xl p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const PART =
  'flex h-full min-w-0 flex-col justify-between p-2.5 transition-opacity duration-150';

const YEARLY = 48000;

const PANELS = [
  { size: 40, min: 8 },
  { size: 25, min: 8 },
  { size: 20, min: 8 },
  { size: 15, min: 8 },
];

const SHARES = [
  {
    name: 'Stage',
    handle: 'Between stage and artists',
    tint: 'color-mix(in oklab,var(--series-1) 22%,transparent)',
    buys: 1600,
    single: 'evening of stage hire',
    unit: 'evenings of stage hire',
  },
  {
    name: 'Artists',
    handle: 'Between artists and print',
    tint: 'color-mix(in oklab,var(--series-2) 22%,transparent)',
    buys: 750,
    single: 'artist fee',
    unit: 'artist fees',
  },
  {
    name: 'Print',
    handle: 'Between print and reserve',
    tint: 'color-mix(in oklab,var(--series-3) 22%,transparent)',
    buys: 2,
    single: 'printed programme',
    unit: 'printed programmes',
  },
  {
    name: 'Reserve',
    handle: '',
    tint: 'color-mix(in oklab,var(--series-4) 22%,transparent)',
    buys: 4000,
    single: 'month of running costs',
    unit: 'months of running costs',
  },
];

type Share = (typeof SHARES)[number];

function amountOf(size: number) {
  const exact = (YEARLY * size) / 100;
  return Math.round(exact / 100) * 100;
}

function moneyOf(amount: number) {
  return `$${amount.toLocaleString('en-US')}`;
}

function buysTextOf({ buys, single, unit }: Share, amount: number) {
  const count = Math.floor(amount / buys);
  if (count === 1) {
    return `1 ${single}`;
  }
  return `${count} ${unit}`;
}

function statusOf(isCurrent: boolean) {
  if (isCurrent) {
    return 'This split is saved.';
  }
  return 'Drag a line to move money from one part to the next.';
}

function SplitActions({ layout }: { layout: PanelLayout }) {
  const [savedSizes, setSavedSizes] = useState<readonly number[]>([]);
  const { sizes, reset } = layout;
  const isCurrent = sizes.every((size, index) => size === savedSizes[index]);

  return (
    <div className='flex flex-wrap items-center gap-2'>
      <p aria-live='polite' className='text-muted-foreground flex-1 text-xs'>
        {statusOf(isCurrent)}
      </p>
      <Button variant='ghost' onClick={reset}>
        Start over
      </Button>
      <Button disabled={isCurrent} onClick={() => setSavedSizes(sizes)}>
        Save this split
      </Button>
    </div>
  );
}

export default function Resizable04() {
  const layout = usePanels(PANELS);

  return (
    <section aria-label='Festival budget' className={CARD}>
      <div className='flex items-baseline justify-between gap-3'>
        <h3 className='text-sm font-medium'>Split the festival budget</h3>
        <p className='text-muted-foreground text-xs tabular-nums'>
          {`${moneyOf(YEARLY)}, illustrative`}
        </p>
      </div>
      <div className='bg-foreground/[0.03] h-24 overflow-hidden rounded-lg'>
        <ResizableGroup layout={layout}>
          {SHARES.map(({ name, handle, tint }, index) => (
            <Fragment key={name}>
              <ResizablePanel index={index}>
                <div className={PART} style={{ background: tint }}>
                  <span className='truncate text-xs font-medium'>{name}</span>
                  <span className='truncate text-xs tabular-nums'>
                    {`${Math.round(layout.sizeOf(index))}%`}
                  </span>
                </div>
              </ResizablePanel>
              {handle && (
                <ResizableHandle index={index} label={handle} withGrip />
              )}
            </Fragment>
          ))}
        </ResizableGroup>
      </div>
      <dl className='flex flex-col gap-2'>
        {SHARES.map((share, index) => {
          const amount = amountOf(layout.sizeOf(index));
          return (
            <div
              key={share.name}
              className='flex items-baseline gap-3 text-[13px]'
            >
              <dt className='w-16 shrink-0 font-medium'>{share.name}</dt>
              <dd className='text-muted-foreground min-w-0 flex-1 truncate text-xs'>
                {buysTextOf(share, amount)}
              </dd>
              <dd className='tabular-nums'>{moneyOf(amount)}</dd>
            </div>
          );
        })}
      </dl>
      <SplitActions layout={layout} />
    </section>
  );
}
