'use client';

import { cn } from '@/registry/ndeko/lib/utils';

import { priceOf } from './format';
import { PANEL_TITLE } from './looks';
import {
  bookOf,
  marketShownBy,
  spreadLabelOf,
  takeLevel,
  type BookRow,
  type DeskProps,
} from './model';

const DEPTH =
  'pointer-events-none absolute inset-0 origin-right transition-transform duration-200 ease-(--ease-out-strong) motion-reduce:transition-none rtl:origin-left';

type SideLook = {
  action: string;
  depth: string;
  price: string;
};

const ASK: SideLook = {
  action: 'Buy',
  depth: 'bg-destructive/10',
  price: 'text-destructive-ink text-start',
};

const BID: SideLook = {
  action: 'Sell',
  depth: 'bg-success/10',
  price: 'text-success-foreground text-start',
};

type BookLevelProps = {
  row: BookRow;
  look: SideLook;
  onTake: () => void;
};

function BookLevel({ row, look, onTake }: BookLevelProps) {
  return (
    <button
      type='button'
      aria-label={`${look.action} at ${row.price}, ${row.size} shares`}
      onClick={onTake}
      className='hover:bg-foreground/5 focus-visible:ring-ring/25 relative grid min-h-6 w-full flex-1 cursor-pointer grid-cols-3 items-center gap-2 px-3 text-xs tabular-nums outline-none focus-visible:ring-[3px]'
    >
      <span
        aria-hidden='true'
        className={cn(DEPTH, look.depth)}
        style={{ transform: row.transform }}
      />
      <span className={look.price}>{row.price}</span>
      <span className='text-end'>{row.size}</span>
      <span className='text-muted-foreground text-end'>{row.total}</span>
    </button>
  );
}

export function DepthBook({ desk, act }: DeskProps) {
  function take(cents: number, isAsk: boolean) {
    act((current) => takeLevel(current, cents, isAsk));
  }

  return (
    <>
      <h2 className={PANEL_TITLE}>Order book</h2>
      <div
        aria-hidden='true'
        className='text-muted-foreground grid shrink-0 grid-cols-3 gap-2 px-3 pb-1 text-xs'
      >
        <span>Price</span>
        <span className='text-end'>Shares</span>
        <span className='text-end'>Total</span>
      </div>
      <div className='flex min-h-0 flex-1 flex-col overflow-y-auto pb-2'>
        {bookOf(desk, true).map((row, place) => (
          <BookLevel
            key={place}
            row={row}
            look={ASK}
            onTake={() => take(row.cents, true)}
          />
        ))}
        <div className='flex shrink-0 items-baseline justify-between px-3 py-2'>
          <span className='text-sm font-semibold tabular-nums'>
            {priceOf(marketShownBy(desk).price)}
          </span>
          <span className='text-muted-foreground text-xs tabular-nums'>
            {spreadLabelOf(desk)}
          </span>
        </div>
        {bookOf(desk, false).map((row, place) => (
          <BookLevel
            key={place}
            row={row}
            look={BID}
            onTake={() => take(row.cents, false)}
          />
        ))}
      </div>
    </>
  );
}
