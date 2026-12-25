'use client';

import { useState } from 'react';

import { CheckIcon, PlusIcon } from '@/registry/ndeko/lib/icons';
import { AnimatedSize } from '@/registry/ndeko/ui/animated-size';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/registry/ndeko/ui/command';
import {
  figureOf,
  percentChangeOf,
  Sparkline,
  TrendText,
} from '@/registry/ndeko/ui/sparkline';

import {
  dayValuesOf,
  listingOf,
  LISTINGS,
  type Listing,
} from './_parts/market';
import { SIMULATED, SymbolCell } from './_parts/panel';

const CARD =
  'bg-card hairline-ring ring-border w-full min-w-0 max-w-md overflow-hidden rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const PREVIEW = 'bg-foreground/[0.025] flex items-center gap-3 px-4 py-3';

const SECTORS = [
  'Technology',
  'Industrials',
  'Consumer',
  'Energy',
  'Health',
  'Materials',
];

const KEPT_RECENT = 3;

const FIRST_RECENT = ['KAIO', 'TDWL'];

const FIRST_WATCHED = ['HLDN'];

function searchValueOf(prefix: string, listing: Listing) {
  const { symbol, name, sector } = listing;
  return `${prefix} ${symbol} ${name} ${sector}`;
}

function listingsIn(sector: string) {
  return LISTINGS.filter((listing) => listing.sector === sector);
}

function withRecent(recent: readonly string[], symbol: string) {
  const others = recent.filter((known) => known !== symbol);
  return [symbol, ...others].slice(0, KEPT_RECENT);
}

function toggled(watched: readonly string[], symbol: string) {
  if (watched.includes(symbol)) {
    return watched.filter((known) => known !== symbol);
  }
  return [...watched, symbol];
}

type ListingItemProps = {
  prefix: string;
  listing: Listing;
  onPick: (symbol: string) => void;
};

function ListingItem({ prefix, listing, onPick }: ListingItemProps) {
  const { symbol, name, price, previous } = listing;

  return (
    <CommandItem
      value={searchValueOf(prefix, listing)}
      className='h-11 gap-3'
      onSelect={() => onPick(symbol)}
    >
      <SymbolCell symbol={symbol} name={name} />
      <span className='ms-auto flex items-center gap-3 tabular-nums'>
        {figureOf(price, 2)}
        <TrendText
          value={percentChangeOf(previous, price)}
          className='w-16 justify-end text-xs'
        />
      </span>
    </CommandItem>
  );
}

export default function Trading13() {
  const [query, setQuery] = useState('');
  const [recent, setRecent] = useState(FIRST_RECENT);
  const [watched, setWatched] = useState(FIRST_WATCHED);
  const [picked, setPicked] = useState('KAIO');
  const shown = listingOf(picked);
  const isWatched = watched.includes(picked);

  const pick = (symbol: string) => {
    setRecent(withRecent(recent, symbol));
    setPicked(symbol);
  };

  return (
    <section aria-label='Symbol search' className={CARD}>
      <Command
        label='Find a symbol'
        className='h-auto rounded-none bg-transparent'
      >
        <CommandInput
          value={query}
          onValueChange={setQuery}
          placeholder='Symbol, company or sector'
          aria-label='Find a symbol'
        />
        <AnimatedSize>
          <CommandList className='max-h-80'>
            <CommandEmpty className='flex flex-col items-center gap-3 py-8'>
              <span>{`Nothing matches “${query}”`}</span>
              <Button variant='outline' size='sm' onClick={() => setQuery('')}>
                Clear the search
              </Button>
            </CommandEmpty>
            {query === '' && (
              <CommandGroup heading='Recent'>
                {recent.map((symbol) => (
                  <ListingItem
                    key={symbol}
                    prefix='Recent'
                    listing={listingOf(symbol)}
                    onPick={pick}
                  />
                ))}
              </CommandGroup>
            )}
            {SECTORS.map((sector) => (
              <CommandGroup key={sector} heading={sector}>
                {listingsIn(sector).map((listing) => (
                  <ListingItem
                    key={listing.symbol}
                    prefix='All'
                    listing={listing}
                    onPick={pick}
                  />
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </AnimatedSize>
      </Command>
      <div className={PREVIEW}>
        <div className='min-w-0 flex-1'>
          <p className='truncate text-[13px] font-medium'>{shown.name}</p>
          <p className='text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 text-xs'>
            {shown.sector}
            <Badge variant='outline'>{SIMULATED}</Badge>
          </p>
        </div>
        <Sparkline
          values={dayValuesOf(shown, 32)}
          label={`${shown.symbol} today`}
          className='w-20 shrink-0 max-sm:hidden'
        />
        <Button
          variant='outline'
          size='sm'
          className='min-w-24 shrink-0'
          aria-pressed={isWatched}
          onClick={() => setWatched(toggled(watched, picked))}
        >
          {isWatched ? (
            <>
              <CheckIcon className='text-success-foreground size-3.5' />
              Watching
            </>
          ) : (
            <>
              <PlusIcon className='size-3.5' />
              Watch
            </>
          )}
        </Button>
      </div>
    </section>
  );
}
