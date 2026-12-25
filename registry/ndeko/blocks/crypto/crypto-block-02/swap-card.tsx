'use client';

import { Fragment, useId, useState } from 'react';

import { useTimeouts } from '@/registry/ndeko/hooks/use-timeouts';
import {
  ArrowUpDownIcon,
  ChevronRightIcon,
  SlidersIcon,
} from '@/registry/ndeko/lib/icons';
import { numberOf, plainAmountOf } from '@/registry/ndeko/ui/amount-input';
import { Button, buttonVariants } from '@/registry/ndeko/ui/button';
import { Fold } from '@/registry/ndeko/ui/chat-motion';
import { Checkbox } from '@/registry/ndeko/ui/checkbox';
import { Label } from '@/registry/ndeko/ui/label';
import { MorphButton, type MorphState } from '@/registry/ndeko/ui/morph-button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/registry/ndeko/ui/popover';
import { Segments } from '@/registry/ndeko/ui/segments';
import { TokenMark } from '@/registry/ndeko/ui/token-mark';

import { DetailRow, Illustrative, Outcome, Panel } from './panel';
import {
  IMPACT_INKS,
  impactLevelOf,
  quoteOf,
  rateWordsOf,
  SLIPPAGE_SEGMENTS,
  swapProblemOf,
  type Slippage,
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
  slippage: Slippage;
  onChange: (slippage: Slippage) => void;
};

function SlippageMenu({ slippage, onChange }: SlippageMenuProps) {
  return (
    <Popover>
      <PopoverTrigger
        className={buttonVariants({ variant: 'ghost', size: 'sm' })}
        aria-label={`Slippage, ${slippage}%`}
      >
        <SlidersIcon className='size-3.5' />
        <span className='tabular-nums'>{`${slippage}%`}</span>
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

export function SwapCard() {
  const [pair, setPair] = useState<Pair>({ from: 'TRN', to: 'VELD' });
  const [amount, setAmount] = useState('2.5');
  const [slippage, setSlippage] = useState<Slippage>('0.5');
  const [isQuoting, setIsQuoting] = useState(false);
  const [isSwapping, setIsSwapping] = useState(false);
  const [acceptsImpact, setAcceptsImpact] = useState(false);
  const [doneWords, setDoneWords] = useState<string | null>(null);
  const { schedule, clearAll } = useTimeouts();
  const checkId = useId();

  const from = tokenOf(pair.from);
  const to = tokenOf(pair.to);
  const paid = numberOf(amount);
  const quote = quoteOf(from, to, paid, Number(slippage));
  const problem = swapProblemOf(from, paid);
  const hasQuote = !problem;
  const level = impactLevelOf(quote.impact);
  const isSevere = hasQuote && level === 'severe';
  const isUnconfirmed = isSevere && !acceptsImpact;
  const isBlocked = !hasQuote || isUnconfirmed || isQuoting;
  const labels = {
    idle: problem ?? `Swap ${pair.from} for ${pair.to}`,
    busy: 'Swapping',
    done: 'Swapped',
  };
  let morphState: MorphState = 'idle';
  if (isSwapping) {
    morphState = 'busy';
  }

  function askQuote() {
    clearAll();
    setAcceptsImpact(false);
    setIsQuoting(true);
    schedule(() => setIsQuoting(false), QUOTE_MS);
  }

  function changePair(next: Pair) {
    setPair(next);
    askQuote();
  }

  function changeAmount(next: string) {
    setAmount(next);
    askQuote();
  }

  function swap() {
    const paidWords = tokenAmountOf(paid, pair.from);
    const gotWords = tokenAmountOf(quote.received, pair.to);
    setIsSwapping(true);
    schedule(() => {
      setIsSwapping(false);
      setDoneWords(`${paidWords} became ${gotWords}.`);
    }, SWAP_MS);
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
          <Button variant='outline' onClick={restart}>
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
      <fieldset disabled={isSwapping} className='flex min-w-0 flex-col gap-4'>
        <div className='relative flex flex-col gap-1.5'>
          <TokenField
            label='You pay'
            symbol={pair.from}
            amount={amount}
            onTokenChange={(picked) => changePair(pairFrom(pair, picked))}
            onAmountChange={changeAmount}
          />
          <Button
            variant='secondary'
            size='icon'
            aria-label='Swap the two tokens around'
            className={FLIP}
            onClick={() => changePair({ from: pair.to, to: pair.from })}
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
            aria-busy={isQuoting}
            className='flex flex-col gap-2 transition-opacity duration-150 aria-busy:opacity-50'
          >
            <DetailRow label='Rate'>
              {rateWordsOf(from, to, quote.rate)}
            </DetailRow>
            <DetailRow label='Route'>
              <span className={ROUTE}>
                {quote.route.map((symbol, index) => (
                  <Fragment key={symbol}>
                    {index > 0 && (
                      <ChevronRightIcon className='text-muted-foreground size-3' />
                    )}
                    <TokenMark seed={symbol} size='xs' />
                    {symbol}
                  </Fragment>
                ))}
              </span>
            </DetailRow>
            <DetailRow label='Price impact'>
              <span className={IMPACT_INKS[level]}>
                {impactWordsOf(quote.impact)}
              </span>
            </DetailRow>
            <DetailRow label='Swap fee, 0.3%'>{usdOf(quote.feeUsd)}</DetailRow>
            <DetailRow label='Least you receive'>
              {tokenAmountOf(quote.least, pair.to)}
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
              {`This order is large for the pool. I accept to lose about ${quote.impact.toFixed(1)}% of its value.`}
            </Label>
          </div>
        </Fold>
        <MorphButton
          state={morphState}
          labels={labels}
          size='lg'
          disabled={isBlocked}
          className='w-full'
          onClick={swap}
        />
      </fieldset>
      <Illustrative text='Illustrative prices. A swap cannot be undone once it is confirmed.' />
    </Panel>
  );
}
