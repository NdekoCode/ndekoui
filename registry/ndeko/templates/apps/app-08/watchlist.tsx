'use client';

import { useRef } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import { Input } from '@/registry/ndeko/ui/input';

import { moveLookOf, PANEL_TITLE } from './looks';
import {
  openListing,
  stepListing,
  watchedQuotesOf,
  type DeskProps,
  type Quote,
} from './model';

const ROW =
  'flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-1.5 text-start text-[13px] outline-none transition-colors duration-150 focus-visible:ring-[3px] focus-visible:ring-ring/25';

function rowLookOf(isOpen: boolean) {
  if (isOpen) {
    return 'bg-foreground/[0.07]';
  }
  return 'hover:bg-foreground/[0.03]';
}

function stepOf(key: string) {
  if (key === 'ArrowDown') {
    return 1;
  }
  if (key === 'ArrowUp') {
    return -1;
  }
  return 0;
}

type WatchButtonProps = {
  quote: Quote;
  isOpen: boolean;
  onOpen: () => void;
};

function WatchButton({ quote, isOpen, onOpen }: WatchButtonProps) {
  return (
    <button
      type='button'
      aria-pressed={isOpen}
      onClick={onOpen}
      className={cn(ROW, rowLookOf(isOpen))}
    >
      <span className='flex min-w-0 flex-col leading-tight'>
        <span className='font-medium'>{quote.symbol}</span>
        <span className='text-muted-foreground truncate text-xs'>
          {quote.name}
        </span>
      </span>
      <span className='flex flex-col text-end leading-tight'>
        <span className='tabular-nums'>{quote.price}</span>
        <span className={cn('text-xs', moveLookOf(quote.isUp))}>
          {quote.change}
        </span>
      </span>
    </button>
  );
}

export function Watchlist({ desk, act }: DeskProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const quotes = watchedQuotesOf(desk);
  const isEmpty = quotes.length === 0;

  function focusOpenRow() {
    const row = listRef.current?.querySelector<HTMLElement>(
      "[aria-pressed='true']"
    );
    row?.focus();
  }

  function walk(event: React.KeyboardEvent) {
    const step = stepOf(event.key);
    if (step === 0) {
      return;
    }
    event.preventDefault();
    act((current) => stepListing(current, step));
    requestAnimationFrame(focusOpenRow);
  }

  return (
    <>
      <h2 className={PANEL_TITLE}>Watchlist</h2>
      <div className='px-2 pb-2'>
        <Input
          type='search'
          aria-label='Search the watchlist'
          placeholder='Symbol or company'
          value={desk.query}
          onValueChange={(query) => act((current) => ({ ...current, query }))}
        />
      </div>
      <div
        ref={listRef}
        role='group'
        aria-label='Symbols, arrow keys move between them'
        onKeyDown={walk}
        className='flex min-h-0 flex-1 flex-col gap-px overflow-y-auto px-1 pb-1'
      >
        {quotes.map((quote) => (
          <WatchButton
            key={quote.index}
            quote={quote}
            isOpen={quote.index === desk.open}
            onOpen={() => act((current) => openListing(current, quote.index))}
          />
        ))}
        {isEmpty && (
          <p className='text-muted-foreground px-2 py-6 text-center text-xs'>
            No symbol matches this search.
          </p>
        )}
      </div>
    </>
  );
}
