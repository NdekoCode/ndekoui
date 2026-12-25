'use client';

import { Fragment, useId, useState } from 'react';

import {
  ArrowUpDownIcon,
  ChevronRightIcon,
  SlidersIcon,
} from '@/registry/ndeko/lib/icons';
import { numberOf, plainAmountOf } from '@/registry/ndeko/ui/amount-input';
import { Button } from '@/registry/ndeko/ui/button';
import { Fold } from '@/registry/ndeko/ui/chat-motion';
import { Checkbox } from '@/registry/ndeko/ui/checkbox';
import { Label } from '@/registry/ndeko/ui/label';
import { MorphButton } from '@/registry/ndeko/ui/morph-button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/registry/ndeko/ui/popover';
import { Segments } from '@/registry/ndeko/ui/segments';
import { TokenMark } from '@/registry/ndeko/ui/token-mark';

import {
  DetailRow,
  Illustrative,
  Outcome,
  Panel,
  morphStateOf,
  useWork,
} from './panel';
import {
  IMPACT_INK,
  SLIPPAGE_SEGMENTS,
  impactLevelOf,
  quoteOf,
  rateWordsOf,
  swapProblemOf,
} from './swap-quote';
import { TokenField } from './token-field';
import { tokenAmountOf, tokenOf, usdOf } from './wallet';

const QUOTE_MS = 450;

const SWAP_MS = 1500;

const FLIP =
  'border-card bg-card hover:bg-muted absolute start-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 rounded-md border-4';

const ROUTE = 'flex flex-wrap items-center justify-end gap-1.5';

type Pair = {
  from: string;
  to: string;
};

function pairFrom(pair: Pair, picked: string): Pair {
  if (picked === pair.to) {
    return { from: picked, to: pair.from };
  }
  return { from: picked, to: pair.to };
}

function pairTo(pair: Pair, picked: string): Pair {
  if (picked === pair.from) {
    return { from: pair.to, to: picked };
  }
  return { from: pair.from, to: picked };
}

function receivedTextOf(received: number) {
  if (received <= 0) {
    return '';
  }
  return plainAmountOf(received, 6);
}

function impactWordsOf(impact: number) {
  if (impact < 0.01) {
    return 'Under 0.01%';
  }
  return `${impact.toFixed(2)}%`;
}

type SlippageMenuProps = {
  slippage: string;
  onChange: (slippage: string) => void;
};

function SlippageMenu({ slippage, onChange }: SlippageMenuProps) {
  return (
    <Popover>
      <PopoverTrigger
        render={<Button variant='ghost' size='sm' />}
        aria-label={`Slippage, ${slippage}%`}
      >
        <SlidersIcon className='size-3.5' />
        <span className='tabular-nums'>{slippage}%</span>
      </PopoverTrigger>
      <PopoverContent align='end' className='w-64 p-3'>
        <div className='flex flex-col gap-2'>
          <p className='text-[13px] font-medium'>Slippage limit</p>
          <p className='text-muted-foreground text-xs text-pretty'>
            If the price moves against you by more than this, the swap is
            cancelled.
          </p>
          <Segments
            value={slippage}
            segments={SLIPPAGE_SEGMENTS}
            label='Slippage limit'
            onValueChange={onChange}
          />
        </div>
      </PopoverContent>
    </Popover>
  );
}

type RouteProps = {
  symbols: readonly string[];
};

function Route({ symbols }: RouteProps) {
  return (
    <span className={ROUTE}>
      {symbols.map((symbol, index) => (
        <Fragment key={symbol}>
          {index > 0 && (
            <ChevronRightIcon className='text-muted-foreground size-3' />
          )}
          <TokenMark seed={symbol} size='xs' />
          {symbol}
        </Fragment>
      ))}
    </span>
  );
}

export function SwapCard() {
  const checkId = useId();
  const [pair, setPair] = useState<Pair>({ from: 'TRN', to: 'VELD' });
  const [amount, setAmount] = useState('2.5');
  const [slippage, setSlippage] = useState('0.5');
  const [acceptsImpact, setAcceptsImpact] = useState(false);
  const [doneWords, setDoneWords] = useState<string | null>(null);

  const from = tokenOf(pair.from);
  const to = tokenOf(pair.to);
  const count = numberOf(amount);
  const quote = quoteOf(from, to, count, numberOf(slippage));
  const problem = swapProblemOf(from, to, count);
  const hasQuote = problem === null;
  const level = impactLevelOf(quote.impact);
  const isSevere = hasQuote && level === 'severe';
  const isUnconfirmed = isSevere && !acceptsImpact;

  const quoting = useWork(QUOTE_MS);
  const swapping = useWork(SWAP_MS, () => {
    const paid = tokenAmountOf(count, pair.from);
    const got = tokenAmountOf(quote.received, pair.to);
    setDoneWords(`${paid} became ${got}.`);
  });
  const cannotSwap = !hasQuote || isUnconfirmed;
  const isBlocked = cannotSwap || quoting.isWorking;

  function changePair(next: Pair) {
    setPair(next);
    setAcceptsImpact(false);
    quoting.start();
  }

  function changeAmount(next: string) {
    setAmount(next);
    setAcceptsImpact(false);
    quoting.start();
  }

  function flip() {
    changePair({ from: pair.to, to: pair.from });
  }

  function restart() {
    setDoneWords(null);
    setAmount('');
    setAcceptsImpact(false);
  }

  if (doneWords) {
    return (
      <Panel title='Swap'>
        <Outcome tone='success' title='Swap complete' text={doneWords}>
          <Button type='button' variant='outline' onClick={restart}>
            Make another swap
          </Button>
        </Outcome>
      </Panel>
    );
  }

  return (
    <Panel
      title='Swap'
      hint='Trade one token for another from your own wallet.'
      action={<SlippageMenu slippage={slippage} onChange={setSlippage} />}
    >
      <fieldset
        disabled={swapping.isWorking}
        className='flex min-w-0 flex-col gap-4'
      >
        <div className='relative flex flex-col gap-1.5'>
          <TokenField
            label='You pay'
            symbol={pair.from}
            amount={amount}
            onTokenChange={(picked) => changePair(pairFrom(pair, picked))}
            onAmountChange={changeAmount}
          />
          <Button
            type='button'
            variant='secondary'
            size='icon'
            aria-label='Swap the two tokens around'
            className={FLIP}
            onClick={flip}
          >
            <ArrowUpDownIcon className='size-4' />
          </Button>
          <TokenField
            label='You receive, estimated'
            symbol={pair.to}
            amount={receivedTextOf(quote.received)}
            onTokenChange={(picked) => changePair(pairTo(pair, picked))}
          />
        </div>
        <Fold open={hasQuote}>
          <div
            aria-busy={quoting.isWorking}
            className='flex flex-col gap-2 transition-opacity duration-150 aria-busy:opacity-50'
          >
            <DetailRow label='Rate'>
              {rateWordsOf(from, to, quote.rate)}
            </DetailRow>
            <DetailRow label='Route'>
              <Route symbols={quote.route} />
            </DetailRow>
            <DetailRow label='Price impact'>
              <span className={IMPACT_INK[level]}>
                {impactWordsOf(quote.impact)}
              </span>
            </DetailRow>
            <DetailRow label='Swap fee, 0.3%'>{usdOf(quote.feeUsd)}</DetailRow>
            <DetailRow label='Least you receive'>
              {tokenAmountOf(quote.least, to.symbol)}
            </DetailRow>
          </div>
        </Fold>
        <Fold open={isSevere}>
          <div className='bg-destructive/10 flex items-start gap-2.5 rounded-lg p-3'>
            <Checkbox
              id={checkId}
              checked={acceptsImpact}
              onCheckedChange={setAcceptsImpact}
              className='mt-0.5'
            />
            <Label
              htmlFor={checkId}
              className='text-destructive-ink leading-snug font-normal'
            >
              This order is large for the pool. I accept to lose about{' '}
              {quote.impact.toFixed(1)}% of its value.
            </Label>
          </div>
        </Fold>
        <MorphButton
          type='button'
          state={morphStateOf(swapping.isWorking)}
          labels={{
            idle: problem ?? `Swap ${pair.from} for ${pair.to}`,
            busy: 'Swapping',
            done: 'Swapped',
          }}
          size='lg'
          disabled={isBlocked}
          className='w-full'
          onClick={swapping.start}
        />
      </fieldset>
      <Illustrative text='Illustrative prices. A swap cannot be undone once it is confirmed.' />
    </Panel>
  );
}
