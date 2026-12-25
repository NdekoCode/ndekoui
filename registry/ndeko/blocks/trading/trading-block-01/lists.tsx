'use client';

import { XIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import {
  figureOf,
  moneyOf,
  signedMoneyOf,
  TrendText,
} from '@/registry/ndeko/ui/sparkline';

import type { Desk, Working } from './desk';
import { changeOf, flashClassOf, quoteOf, type Board } from './live';
import { SymbolCell } from './panel';
import { KIND_WORDS, orderWordsOf, SIDE_INKS, totalOf } from './ticket';

const WATCH_ROW =
  'focus-visible:ring-ring/25 hover:bg-foreground/[0.03] aria-current:bg-foreground/[0.06] flex h-12 w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2 outline-none transition-colors duration-150 focus-visible:ring-[3px]';

const TABLE_ROW =
  'hover:bg-foreground/[0.03] flex min-h-12 items-center gap-3 rounded-md px-2 text-[13px] tabular-nums transition-[background-color,opacity] duration-150 starting:opacity-0';

const EMPTY =
  'text-muted-foreground flex h-24 items-center justify-center px-6 text-center text-[13px] text-pretty';

type WatchlistProps = {
  board: Board;
  symbol: string;
  onPick: (symbol: string) => void;
};

export function Watchlist({ board, symbol, onPick }: WatchlistProps) {
  return (
    <ul className='min-h-0 flex-1 overflow-y-auto px-2 pb-2'>
      {board.quotes.map((quote) => {
        const { listing, price } = quote;
        const isCurrent = listing.symbol === symbol;
        return (
          <li key={listing.symbol}>
            <button
              type='button'
              aria-current={isCurrent || undefined}
              className={WATCH_ROW}
              onClick={() => onPick(listing.symbol)}
            >
              <SymbolCell symbol={listing.symbol} name={listing.name} />
              <span className='flex shrink-0 flex-col items-end text-[13px] font-medium tabular-nums'>
                <span
                  className={cn('px-1', flashClassOf(board, listing.symbol))}
                >
                  {figureOf(price, 2)}
                </span>
                <TrendText value={changeOf(quote)} className='px-1 text-xs' />
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

type HoldingListProps = {
  desk: Desk;
  board: Board;
  onPick: (symbol: string) => void;
};

export function HoldingList({ desk, board, onPick }: HoldingListProps) {
  if (desk.holdings.length === 0) {
    return (
      <p className={EMPTY}>
        Nothing held yet. A filled buy order appears here.
      </p>
    );
  }
  return (
    <ul className='px-2 pb-2'>
      {desk.holdings.map(({ symbol, quantity, cost }) => {
        const { listing, price } = quoteOf(board, symbol);
        const profit = quantity * (price - cost);
        return (
          <li key={symbol} className={TABLE_ROW}>
            <span className='min-w-0 flex-1'>
              <SymbolCell symbol={symbol} name={listing.name} />
            </span>
            <span className='text-muted-foreground hidden flex-1 text-end @md:block'>
              {`${quantity} at ${figureOf(cost, 2)}`}
            </span>
            <span className='flex-1 text-end font-medium'>
              {moneyOf(quantity * price)}
            </span>
            <span className='flex w-24 justify-end'>
              <TrendText value={profit} text={signedMoneyOf(profit)} />
            </span>
            <Button
              variant='ghost'
              size='sm'
              className='hidden @md:inline-flex'
              aria-label={`Show the ${symbol} chart`}
              onClick={() => onPick(symbol)}
            >
              Chart
            </Button>
          </li>
        );
      })}
    </ul>
  );
}

type OrderListProps = {
  orders: readonly Working[];
  onCancel: (id: number) => void;
};

export function OrderList({ orders, onCancel }: OrderListProps) {
  if (orders.length === 0) {
    return (
      <p className={EMPTY}>
        No order is waiting. Limits and stops wait here until they fill.
      </p>
    );
  }
  return (
    <ul className='px-2 pb-2'>
      {orders.map(({ id, order }) => {
        const words = orderWordsOf(order);
        const kind = KIND_WORDS[order.kind];
        return (
          <li key={id} className={TABLE_ROW}>
            <span
              className={cn(
                'min-w-0 flex-1 truncate font-medium',
                SIDE_INKS[order.side]
              )}
            >
              {words}
            </span>
            <span className='text-muted-foreground flex-1 text-end'>
              {`${kind} at ${figureOf(order.price, 2)}`}
            </span>
            <span className='hidden w-24 text-end font-medium @md:block'>
              {moneyOf(totalOf(order))}
            </span>
            <Button
              variant='ghost'
              size='icon-sm'
              aria-label={`Cancel: ${words}`}
              onClick={() => onCancel(id)}
            >
              <XIcon className='size-3.5' />
            </Button>
          </li>
        );
      })}
    </ul>
  );
}
