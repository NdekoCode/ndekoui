'use client';

import { cn } from '@/registry/ndeko/lib/utils';
import { compactOf, figureOf } from '@/registry/ndeko/ui/sparkline';

const BOOK = 'flex w-full flex-col text-xs tabular-nums';

const COLUMNS = 'grid grid-cols-3 gap-2 px-3';

const HEADINGS = 'text-muted-foreground pb-1 [&>*:not(:first-child)]:text-end';

const LEVEL =
  'hover:bg-foreground/[0.04] focus-visible:ring-ring/25 relative isolate h-6 w-full cursor-pointer items-center text-start outline-none transition-colors duration-150 focus-visible:z-10 focus-visible:ring-[3px] focus-visible:ring-inset disabled:cursor-default';

const DEPTH =
  'absolute inset-y-px right-0 left-0 -z-10 origin-right transition-transform duration-200 ease-(--ease-out-strong) motion-reduce:transition-none';

const SPREAD =
  'bg-foreground/[0.03] my-1 flex h-8 items-center justify-between gap-2 px-3 text-[13px]';

const OWN_MARK =
  'bg-primary absolute top-1/2 left-1 size-1.5 -translate-y-1/2 rounded-full';

const EMPTY =
  'text-muted-foreground flex h-24 items-center justify-center text-[13px]';

const DEFAULT_ROWS = 8;

const NO_PRICES: readonly number[] = [];

const SAME_PRICE_WITHIN = 0.0001;

type BookLevel = {
  price: number;
  size: number;
};

type BookSide = 'bid' | 'ask';

type LevelRow = BookLevel & {
  total: number;
  share: number;
  isOwn: boolean;
};

const PRICE_INKS: Record<BookSide, string> = {
  bid: 'text-success-foreground',
  ask: 'text-destructive-ink',
};

const DEPTH_TINTS: Record<BookSide, string> = {
  bid: 'bg-success/12',
  ask: 'bg-destructive/10',
};

const SIDE_WORDS: Record<BookSide, string> = {
  bid: 'Bid',
  ask: 'Ask',
};

function isSamePrice(left: number, right: number) {
  const distance = Math.abs(left - right);
  return distance < SAME_PRICE_WITHIN;
}

function totalOf(levels: readonly BookLevel[], rows: number) {
  let total = 0;
  for (const level of levels.slice(0, rows)) {
    total += level.size;
  }
  return total;
}

function levelRowsOf(
  levels: readonly BookLevel[],
  rows: number,
  deepest: number,
  ownPrices: readonly number[]
) {
  const shown: LevelRow[] = [];
  const divisor = Math.max(deepest, 1);
  let total = 0;
  for (const { price, size } of levels.slice(0, rows)) {
    total += size;
    const share = Math.min(total / divisor, 1);
    const isOwn = ownPrices.some((own) => isSamePrice(own, price));
    shown.push({ price, size, total, share, isOwn });
  }
  return shown;
}

function spreadOf(bids: readonly BookLevel[], asks: readonly BookLevel[]) {
  const bid = bids.at(0);
  const ask = asks.at(0);
  if (!bid || !ask) {
    return undefined;
  }
  return ask.price - bid.price;
}

function middleOf(bids: readonly BookLevel[], asks: readonly BookLevel[]) {
  const bid = bids.at(0);
  const ask = asks.at(0);
  if (!bid || !ask) {
    return undefined;
  }
  const sum = ask.price + bid.price;
  return sum / 2;
}

function levelLabelOf(side: BookSide, row: LevelRow, decimals: number) {
  const word = SIDE_WORDS[side];
  const price = figureOf(row.price, decimals);
  const size = figureOf(row.size, 0);
  const total = figureOf(row.total, 0);
  const label = `${word} ${price}, size ${size}, total ${total}`;
  if (row.isOwn) {
    return `${label}, your order is here`;
  }
  return label;
}

type LevelButtonProps = {
  row: LevelRow;
  side: BookSide;
  decimals: number;
  onPick?: (price: number) => void;
};

function LevelButton({ row, side, decimals, onPick }: LevelButtonProps) {
  const scale = row.share.toFixed(3);

  return (
    <button
      type='button'
      aria-label={levelLabelOf(side, row, decimals)}
      disabled={!onPick}
      className={cn(COLUMNS, LEVEL)}
      onClick={() => onPick?.(row.price)}
    >
      <span
        aria-hidden='true'
        className={cn(DEPTH, DEPTH_TINTS[side])}
        style={{ transform: `scaleX(${scale})` }}
      />
      {row.isOwn && <span aria-hidden='true' className={OWN_MARK} />}
      <span className={PRICE_INKS[side]}>{figureOf(row.price, decimals)}</span>
      <span className='text-end'>{figureOf(row.size, 0)}</span>
      <span className='text-muted-foreground text-end'>
        {compactOf(row.total)}
      </span>
    </button>
  );
}

type OrderBookProps = {
  bids: readonly BookLevel[];
  asks: readonly BookLevel[];
  label: string;
  rows?: number;
  decimals?: number;
  ownPrices?: readonly number[];
  onPick?: (price: number) => void;
  className?: string;
};

function OrderBook({
  bids,
  asks,
  label,
  rows = DEFAULT_ROWS,
  decimals = 2,
  ownPrices = NO_PRICES,
  onPick,
  className,
}: OrderBookProps) {
  const classes = cn(BOOK, className);
  const spread = spreadOf(bids, asks);
  const middle = middleOf(bids, asks);
  if (spread === undefined || middle === undefined) {
    return (
      <div role='group' aria-label={label} className={classes}>
        <p className={EMPTY}>No orders in the book</p>
      </div>
    );
  }

  const bidTotal = totalOf(bids, rows);
  const askTotal = totalOf(asks, rows);
  const deepest = Math.max(bidTotal, askTotal);
  const bidRows = levelRowsOf(bids, rows, deepest, ownPrices);
  const askRows = levelRowsOf(asks, rows, deepest, ownPrices).reverse();
  const percent = (spread / middle) * 100;
  const spreadText = figureOf(spread, decimals);
  const percentText = figureOf(percent, 2);

  return (
    <div
      data-slot='order-book'
      role='group'
      aria-label={label}
      className={classes}
    >
      <div aria-hidden='true' className={cn(COLUMNS, HEADINGS)}>
        <span>Price</span>
        <span>Size</span>
        <span>Total</span>
      </div>
      {askRows.map((row, place) => (
        <LevelButton
          key={place}
          row={row}
          side='ask'
          decimals={decimals}
          onPick={onPick}
        />
      ))}
      <div className={SPREAD}>
        <span className='font-medium'>{figureOf(middle, decimals)}</span>
        <span className='text-muted-foreground text-xs'>
          {`Spread ${spreadText} (${percentText}%)`}
        </span>
      </div>
      {bidRows.map((row, place) => (
        <LevelButton
          key={place}
          row={row}
          side='bid'
          decimals={decimals}
          onPick={onPick}
        />
      ))}
    </div>
  );
}

export {
  OrderBook,
  middleOf,
  spreadOf,
  type BookLevel,
  type BookSide,
  type OrderBookProps,
};
