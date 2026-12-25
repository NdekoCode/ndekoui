'use client';

import { useId, useState } from 'react';

import {
  CoinsIcon,
  RefreshCwIcon,
  SearchIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf, nounOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { Input } from '@/registry/ndeko/ui/input';
import { Label } from '@/registry/ndeko/ui/label';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import { Skeleton } from '@/registry/ndeko/ui/skeleton';
import { Switch } from '@/registry/ndeko/ui/switch';
import { TokenMark } from '@/registry/ndeko/ui/token-mark';

import { EmptyNote, Illustrative, Panel, useWork } from './_parts/panel';
import {
  TOKENS,
  changeInkOf,
  networkOf,
  percentOf,
  tokenAmountOf,
  totalOf,
  usdOf,
  valueOf,
  type Token,
} from './_parts/wallet';

const LOAD_MS = 900;

const SMALL_BALANCE_USD = 5;

const SKELETON_ROWS = ['first', 'second', 'third', 'fourth'];

function isSmall(token: Token) {
  return valueOf(token) < SMALL_BALANCE_USD;
}

const SMALL_COUNT = TOKENS.filter(isSmall).length;

const SMALL_HINT = `${SMALL_COUNT} ${nounOf(SMALL_COUNT, 'token')} under $5`;

const TOKENS_BY_VALUE = TOKENS.toSorted(
  (first, second) => valueOf(second) - valueOf(first)
);

function matchesSearch(token: Token, search: string) {
  const wanted = search.trim().toLowerCase();
  const name = token.name.toLowerCase();
  const symbol = token.symbol.toLowerCase();
  return name.includes(wanted) || symbol.includes(wanted);
}

function shownTokens(search: string, hidesSmall: boolean) {
  const found = TOKENS_BY_VALUE.filter((token) => matchesSearch(token, search));
  if (hidesSmall) {
    return found.filter((token) => !isSmall(token));
  }
  return found;
}

function summaryOf(shown: readonly Token[]) {
  const tokens = countOf(shown.length, 'token');
  const worth = usdOf(totalOf(shown));
  return `${tokens}, ${worth}`;
}

type TokenRowProps = {
  token: Token;
};

function TokenRow({ token }: TokenRowProps) {
  const network = networkOf(token.network);

  return (
    <li className='flex items-center gap-3 px-1 py-2 transition-opacity duration-200 starting:opacity-0'>
      <TokenMark seed={token.symbol} badge={network.id} />
      <div className='flex min-w-0 flex-1 flex-col'>
        <span className='truncate text-[13px] font-medium'>{token.name}</span>
        <span className='text-muted-foreground truncate text-xs'>
          {network.name}
        </span>
      </div>
      <div className='flex flex-col items-end tabular-nums'>
        <span className='text-[13px] font-medium'>{usdOf(valueOf(token))}</span>
        <span className='text-muted-foreground text-xs'>
          {tokenAmountOf(token.balance, token.symbol)}
        </span>
      </div>
      <span
        className={cn(
          'w-14 text-end text-xs tabular-nums max-sm:hidden',
          changeInkOf(token.change)
        )}
      >
        {percentOf(token.change)}
      </span>
    </li>
  );
}

function LoadingRow() {
  return (
    <li className='flex items-center gap-3 px-1 py-2'>
      <Skeleton className='size-8 rounded-full' />
      <div className='flex flex-1 flex-col gap-1.5'>
        <Skeleton className='h-3 w-24' />
        <Skeleton className='h-2.5 w-16' />
      </div>
      <Skeleton className='h-3 w-14' />
    </li>
  );
}

type TokenListProps = {
  tokens: readonly Token[];
  isLoading: boolean;
  onClear: () => void;
};

function TokenList({ tokens, isLoading, onClear }: TokenListProps) {
  if (isLoading) {
    return (
      <ul
        aria-busy='true'
        aria-label='Loading the balances'
        className='flex flex-col'
      >
        {SKELETON_ROWS.map((row) => (
          <LoadingRow key={row} />
        ))}
      </ul>
    );
  }
  if (tokens.length === 0) {
    return (
      <EmptyNote
        icon={<CoinsIcon />}
        title='No token matches'
        hint='Check the spelling, or show the small balances too.'
      >
        <Button type='button' variant='outline' onClick={onClear}>
          Show every token
        </Button>
      </EmptyNote>
    );
  }
  return (
    <ul className='flex flex-col'>
      {tokens.map((token) => (
        <TokenRow key={token.symbol} token={token} />
      ))}
    </ul>
  );
}

export default function Crypto03() {
  const switchId = useId();
  const [search, setSearch] = useState('');
  const [hidesSmall, setHidesSmall] = useState(true);
  const loading = useWork(LOAD_MS);
  const shown = shownTokens(search, hidesSmall);
  const summary = summaryOf(shown);

  function clear() {
    setSearch('');
    setHidesSmall(false);
  }

  return (
    <Panel
      title='Tokens'
      hint={summary}
      action={
        <Button
          type='button'
          variant='ghost'
          size='icon-sm'
          aria-label='Refresh the balances'
          disabled={loading.isWorking}
          className='text-muted-foreground'
          onClick={loading.start}
        >
          <RefreshCwIcon className='size-4' />
        </Button>
      }
    >
      <div className='relative'>
        <SearchIcon className='text-muted-foreground pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2' />
        <Input
          type='search'
          aria-label='Search a token'
          placeholder='Search a token'
          className='ps-8'
          value={search}
          onValueChange={setSearch}
        />
      </div>
      <div className='flex items-center justify-between gap-3'>
        <Label htmlFor={switchId} className='font-normal'>
          Hide small balances
        </Label>
        <div className='flex items-center gap-2'>
          <span className='text-muted-foreground text-xs'>{SMALL_HINT}</span>
          <Switch
            id={switchId}
            checked={hidesSmall}
            onCheckedChange={setHidesSmall}
          />
        </div>
      </div>
      <TokenList tokens={shown} isLoading={loading.isWorking} onClear={clear} />
      <Illustrative text='Illustrative prices and 24 hour changes' />
      <LiveRegion message={summary} />
    </Panel>
  );
}
