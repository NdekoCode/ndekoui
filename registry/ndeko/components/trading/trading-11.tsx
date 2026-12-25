'use client';

import { useState } from 'react';

import { PauseIcon, PlayIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { CompanyMark } from '@/registry/ndeko/ui/company-mark';
import {
  figureOf,
  signedMoneyOf,
  TrendText,
  type Trend,
} from '@/registry/ndeko/ui/sparkline';

import {
  changeOf,
  flashClassOf,
  freshTrendOf,
  quoteOf,
  useLiveBoard,
  type Quote,
} from './_parts/live';
import { SIMULATED } from './_parts/panel';

const STRIP =
  'bg-card hairline-ring ring-border flex w-full min-w-0 items-center rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const WINDOW =
  'group/tape relative min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_2rem,black_calc(100%-2rem),transparent)] motion-reduce:overflow-x-auto motion-reduce:[mask-image:none]';

const TRACK =
  'motion-safe:animate-marquee flex w-max [--marquee-duration:48s] group-focus-within/tape:[animation-play-state:paused] group-hover/tape:[animation-play-state:paused] group-data-[held=true]/tape:[animation-play-state:paused]!';

const ITEM =
  'hover:bg-foreground/[0.04] focus-visible:ring-ring/25 aria-pressed:bg-foreground/[0.06] mx-0.5 inline-flex h-9 cursor-pointer items-center gap-2 rounded-md px-2.5 text-[13px] whitespace-nowrap tabular-nums outline-none transition-colors duration-150 focus-visible:ring-[3px] focus-visible:ring-inset';

const DETAIL =
  'text-muted-foreground flex min-h-5 flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs tabular-nums';

function pauseLabelOf(isHeld: boolean) {
  if (isHeld) {
    return 'Start the ticker tape';
  }
  return 'Pause the ticker tape';
}

type TapeItemProps = {
  quote: Quote;
  freshTrend: Trend | undefined;
  isPicked: boolean;
  tabIndex: number;
  onPick: (symbol: string) => void;
};

function TapeItem({
  quote,
  freshTrend,
  isPicked,
  tabIndex,
  onPick,
}: TapeItemProps) {
  const { symbol, name } = quote.listing;

  return (
    <button
      type='button'
      tabIndex={tabIndex}
      aria-pressed={isPicked}
      className={ITEM}
      onClick={() => onPick(symbol)}
    >
      <CompanyMark seed={name} />
      <span className='font-medium'>{symbol}</span>
      <span className={cn('px-1', flashClassOf(freshTrend))}>
        {figureOf(quote.price, 2)}
      </span>
      <TrendText value={changeOf(quote)} className='text-xs' />
    </button>
  );
}

function QuoteDetail({ quote }: { quote: Quote }) {
  const { name, sector, previous } = quote.listing;

  return (
    <>
      <span className='text-foreground font-medium'>{name}</span>
      <span>{sector}</span>
      <span>{`Previous close ${figureOf(previous, 2)}`}</span>
      <span>{`Moved ${signedMoneyOf(quote.price - previous)}`}</span>
    </>
  );
}

export default function Trading11() {
  const [isHeld, setIsHeld] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const board = useLiveBoard();

  const pick = (symbol: string) => {
    if (symbol === picked) {
      setPicked(null);
      return;
    }
    setPicked(symbol);
  };

  const itemsOf = (tabIndex: number) =>
    board.quotes.map((quote) => (
      <TapeItem
        key={quote.listing.symbol}
        quote={quote}
        freshTrend={freshTrendOf(board, quote.listing.symbol)}
        isPicked={picked === quote.listing.symbol}
        tabIndex={tabIndex}
        onPick={pick}
      />
    ));

  return (
    <section
      aria-label='Ticker tape'
      className='flex w-full max-w-4xl min-w-0 flex-col gap-3'
    >
      <div className={STRIP}>
        <Button
          variant='ghost'
          size='icon-sm'
          className='ms-2 shrink-0'
          aria-label={pauseLabelOf(isHeld)}
          onClick={() => setIsHeld(!isHeld)}
        >
          {isHeld && <PlayIcon />}
          {!isHeld && <PauseIcon />}
        </Button>
        <div className={WINDOW} data-held={isHeld}>
          <div className={TRACK}>
            <div className='flex py-1'>{itemsOf(0)}</div>
            <div className='flex py-1 motion-reduce:hidden' aria-hidden='true'>
              {itemsOf(-1)}
            </div>
          </div>
        </div>
        <Badge
          variant='secondary'
          className='me-3 hidden shrink-0 sm:inline-flex'
        >
          {SIMULATED}
        </Badge>
      </div>
      <div className={DETAIL}>
        {picked ? (
          <QuoteDetail quote={quoteOf(board, picked)} />
        ) : (
          <span>
            Pick a symbol on the tape to read more. It waits while you point at
            it.
          </span>
        )}
      </div>
    </section>
  );
}
