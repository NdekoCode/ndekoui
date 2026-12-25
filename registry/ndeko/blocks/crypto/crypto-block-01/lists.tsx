'use client';

import { useState } from 'react';

import { CoinsIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { Input } from '@/registry/ndeko/ui/input';
import {
  signedPercentOf,
  trendInkOf,
  trendOf,
} from '@/registry/ndeko/ui/sparkline';
import { TokenMark } from '@/registry/ndeko/ui/token-mark';

import { ACTIVITY, daysOf, MoveSummary } from './activity';
import { foundTokens } from './data';
import { EmptyNote, SURFACE } from './panel';
import { tokenAmountOf, usdOf, valueOf, type Token } from './wallet';

const LIST = 'flex flex-col gap-4 p-5';

function shownOrHidden(isHidden: boolean, text: string) {
  if (isHidden) {
    return '••••';
  }
  return text;
}

type TokenRowProps = {
  token: Token;
  isHidden: boolean;
};

function TokenRow({ token, isHidden }: TokenRowProps) {
  const { symbol, name, network, price, balance, change } = token;
  const ink = trendInkOf(trendOf(change));
  const worth = usdOf(valueOf(token));
  const amount = tokenAmountOf(balance, symbol);

  return (
    <li className='flex items-center gap-3'>
      <TokenMark seed={symbol} badge={network} />
      <div className='flex min-w-0 flex-1 flex-col'>
        <span className='truncate text-[13px] font-medium'>{name}</span>
        <span className='text-xs tabular-nums'>
          <span className='text-muted-foreground'>{usdOf(price)}</span>
          <span className={cn('ms-1.5', ink)}>{signedPercentOf(change)}</span>
        </span>
      </div>
      <div className='flex flex-col items-end tabular-nums'>
        <span className='text-[13px] font-medium'>
          {shownOrHidden(isHidden, worth)}
        </span>
        <span className='text-muted-foreground text-xs'>
          {shownOrHidden(isHidden, amount)}
        </span>
      </div>
    </li>
  );
}

type ListProps = {
  isHidden: boolean;
};

export function TokenList({ isHidden }: ListProps) {
  const [search, setSearch] = useState('');
  const found = foundTokens(search);
  const hasNone = found.length === 0;

  return (
    <section aria-label='Tokens' className={cn(SURFACE, LIST)}>
      <div className='flex items-center justify-between gap-3'>
        <h2 className='text-sm font-medium'>Tokens</h2>
        <Input
          type='search'
          aria-label='Search a token'
          placeholder='Search a token'
          className='w-40'
          value={search}
          onValueChange={setSearch}
        />
      </div>
      {hasNone && (
        <EmptyNote
          icon={<CoinsIcon />}
          title='No token matches'
          hint='Try its name or its symbol.'
        >
          <Button variant='outline' onClick={() => setSearch('')}>
            Show every token
          </Button>
        </EmptyNote>
      )}
      {!hasNone && (
        <ul className='flex flex-col gap-4'>
          {found.map((token) => (
            <TokenRow key={token.symbol} token={token} isHidden={isHidden} />
          ))}
        </ul>
      )}
    </section>
  );
}

export function RecentActivity({ isHidden }: ListProps) {
  return (
    <section aria-label='Recent activity' className={cn(SURFACE, LIST)}>
      <h2 className='text-sm font-medium'>Recent activity</h2>
      {daysOf(ACTIVITY).map((day) => (
        <div key={day.name} className='flex flex-col gap-3'>
          <h3 className='text-muted-foreground text-xs'>{day.name}</h3>
          <ul className='flex flex-col gap-3'>
            {day.moves.map((activity) => (
              <li key={activity.id} className='flex min-w-0 items-center gap-3'>
                <MoveSummary activity={activity} isHidden={isHidden} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
