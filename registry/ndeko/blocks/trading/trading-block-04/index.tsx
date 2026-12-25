'use client';

import { useState } from 'react';

import { ChevronLeftIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { StepSwap } from '@/registry/ndeko/ui/auth-card';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { DrawnCheck } from '@/registry/ndeko/ui/drawn-check';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import { Segments } from '@/registry/ndeko/ui/segments';
import {
  figureOf,
  moneyOf,
  Sparkline,
  TrendText,
} from '@/registry/ndeko/ui/sparkline';

import { HoldButton } from './hold-button';
import { Keypad } from './keypad';
import { changeOf, quoteOf, useLiveBoard, type Board } from './live';
import { dayValuesOf } from './market';
import { FigureRow, SIMULATED, SymbolCell } from './panel';
import {
  affordableOf,
  feeOf,
  orderWordsOf,
  quantityFrom,
  SIDE_SEGMENTS,
  totalOf,
  valueOf,
  type Order,
  type Side,
} from './ticket';

const STAGE = 'mx-auto flex w-full max-w-md justify-center p-3 sm:p-6';

const SCREEN =
  'bg-card hairline-ring ring-border flex min-h-[41rem] w-full flex-col overflow-hidden rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const QUOTE_ROW =
  'focus-visible:ring-ring/25 hover:bg-foreground/[0.03] flex h-14 w-full cursor-pointer items-center gap-3 rounded-lg px-2 outline-none transition-colors duration-150 focus-visible:ring-[3px]';

const PART =
  'focus-visible:ring-ring/25 hover:bg-foreground/[0.06] bg-foreground/[0.03] h-8 flex-1 cursor-pointer rounded-md text-[13px] font-medium outline-none transition-colors duration-150 focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-50';

const PARTS = [
  { label: 'A quarter', share: 0.25 },
  { label: 'Half', share: 0.5 },
  { label: 'All', share: 1 },
];

const SHOWN = ['KAIO', 'HLDN', 'LMRA', 'NVRA', 'SLTA', 'FRNW', 'TDWL'];

type Step = 'pick' | 'amount' | 'review' | 'done';

const STEPS: readonly Step[] = ['pick', 'amount', 'review', 'done'];

const TITLES: Record<Step, string> = {
  pick: 'Choose a company',
  amount: 'How many shares',
  review: 'Check the order',
  done: 'Order filled',
};

const STEP_BEFORE: Partial<Record<Step, Step>> = {
  amount: 'pick',
  review: 'amount',
};

const TOTAL_LABELS: Record<Side, string> = {
  buy: 'You pay about',
  sell: 'You receive about',
};

type Wallet = {
  cash: number;
  held: Readonly<Record<string, number>>;
};

const FIRST_WALLET: Wallet = { cash: 3_150, held: { HLDN: 12 } };

function heldOf(wallet: Wallet, symbol: string) {
  return wallet.held[symbol] ?? 0;
}

function mostOf(wallet: Wallet, side: Side, symbol: string, price: number) {
  if (side === 'buy') {
    return affordableOf(wallet.cash, price);
  }
  return heldOf(wallet, symbol);
}

function walletAfter(wallet: Wallet, order: Order): Wallet {
  const { symbol, side, quantity } = order;
  const before = heldOf(wallet, symbol);
  const total = totalOf(order);
  if (side === 'buy') {
    const held = { ...wallet.held, [symbol]: before + quantity };
    return { cash: wallet.cash - total, held };
  }
  const held = { ...wallet.held, [symbol]: before - quantity };
  return { cash: wallet.cash + total, held };
}

function shareWordOf(quantity: number) {
  if (quantity === 1) {
    return 'share';
  }
  return 'shares';
}

function heldWordsOf(held: number) {
  return `You hold ${held} ${shareWordOf(held)}`;
}

function roomWordsOf(side: Side, most: number) {
  if (side === 'buy') {
    return `Your cash covers ${most} ${shareWordOf(most)}`;
  }
  return heldWordsOf(most);
}

function roomClassOf(hasTooMany: boolean) {
  if (hasTooMany) {
    return 'text-destructive-ink text-[13px] font-medium tabular-nums';
  }
  return 'text-muted-foreground text-[13px] tabular-nums';
}

function partTextOf(most: number, share: number) {
  const part = Math.floor(most * share);
  return String(Math.max(part, 1));
}

function stepDotOf(isReached: boolean) {
  const base = 'h-1 flex-1 rounded-full transition-colors duration-200';
  if (isReached) {
    return cn(base, 'bg-primary');
  }
  return cn(base, 'bg-foreground/10');
}

type PickStepProps = {
  board: Board;
  wallet: Wallet;
  onPick: (symbol: string) => void;
};

function PickStep({ board, wallet, onPick }: PickStepProps) {
  return (
    <ul className='flex flex-col px-2'>
      {SHOWN.map((symbol) => {
        const quote = quoteOf(board, symbol);
        const held = heldOf(wallet, symbol);
        return (
          <li key={symbol}>
            <button
              type='button'
              className={QUOTE_ROW}
              onClick={() => onPick(symbol)}
            >
              <span className='min-w-0 flex-1'>
                <SymbolCell symbol={symbol} name={quote.listing.name} />
              </span>
              {held > 0 && <Badge variant='outline'>{`${held} held`}</Badge>}
              <Sparkline
                values={dayValuesOf(quote.listing, 24)}
                label={`${symbol} today`}
                className='w-14 shrink-0'
              />
              <span className='flex w-16 shrink-0 flex-col items-end text-[13px] font-medium tabular-nums'>
                {figureOf(quote.price, 2)}
                <TrendText value={changeOf(quote)} className='text-xs' />
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export default function TradingBlock04() {
  const [step, setStep] = useState<Step>('pick');
  const [symbol, setSymbol] = useState('KAIO');
  const [side, setSide] = useState<Side>('buy');
  const [text, setText] = useState('0');
  const [wallet, setWallet] = useState(FIRST_WALLET);
  const [filled, setFilled] = useState<Order>();
  const board = useLiveBoard();

  const { listing, price } = quoteOf(board, symbol);
  const quantity = quantityFrom(text) ?? 0;
  const order: Order = { symbol, side, quantity, price };
  const most = mostOf(wallet, side, symbol, price);
  const hasTooMany = quantity > most;
  const isReady = quantity > 0 && !hasTooMany;
  const doneOrder = filled ?? order;
  const stepBefore = STEP_BEFORE[step];
  const reached = STEPS.indexOf(step);
  const isDone = step === 'done';
  let spoken = TITLES[step];
  if (isDone) {
    spoken = `Filled: ${orderWordsOf(doneOrder)}`;
  }

  function pick(next: string) {
    setSymbol(next);
    setSide('buy');
    setText('0');
    setStep('amount');
  }

  function confirm() {
    setWallet(walletAfter(wallet, order));
    setFilled(order);
    setStep('done');
  }

  return (
    <div className={STAGE}>
      <section aria-label='Place an order' className={SCREEN}>
        <header className='flex flex-col gap-3 px-4 pt-4 pb-3'>
          <div aria-hidden='true' className='flex gap-1'>
            {STEPS.map((dot, place) => (
              <span key={dot} className={stepDotOf(place <= reached)} />
            ))}
          </div>
          <div className='flex min-h-8 items-center gap-2'>
            {stepBefore && (
              <Button
                variant='ghost'
                size='icon-sm'
                className='-ms-2'
                aria-label='Go back'
                onClick={() => setStep(stepBefore)}
              >
                <ChevronLeftIcon />
              </Button>
            )}
            <h2 className='min-w-0 flex-1 truncate text-base font-semibold'>
              {TITLES[step]}
            </h2>
            <span className='text-[13px] font-medium tabular-nums'>
              <span className='sr-only'>Cash </span>
              {moneyOf(wallet.cash)}
            </span>
          </div>
          <Badge variant='secondary' className='self-start'>
            {SIMULATED}
          </Badge>
        </header>
        <StepSwap stepKey={step}>
          <div className='flex min-h-[33rem] flex-col'>
            {step === 'pick' && (
              <PickStep board={board} wallet={wallet} onPick={pick} />
            )}
            {step === 'amount' && (
              <div className='flex flex-1 flex-col gap-4 px-4 pb-4'>
                <div className='flex items-center justify-between gap-3'>
                  <SymbolCell symbol={symbol} name={listing.name} />
                  <span className='text-[13px] font-medium tabular-nums'>
                    {figureOf(price, 2)}
                  </span>
                </div>
                <Segments
                  value={side}
                  segments={SIDE_SEGMENTS}
                  label='Side'
                  className='w-full'
                  onValueChange={setSide}
                />
                <div className='flex flex-1 flex-col items-center justify-center gap-1 py-2 text-center'>
                  <p
                    aria-live='polite'
                    className='text-5xl leading-14 font-semibold tabular-nums'
                  >
                    {text}
                  </p>
                  <p className='text-muted-foreground text-[13px] tabular-nums'>
                    {moneyOf(valueOf(order))}
                  </p>
                  <p className={roomClassOf(hasTooMany)}>
                    {roomWordsOf(side, most)}
                  </p>
                </div>
                <div className='flex gap-1.5'>
                  {PARTS.map(({ label, share }) => (
                    <button
                      key={label}
                      type='button'
                      disabled={most === 0}
                      className={PART}
                      onClick={() => setText(partTextOf(most, share))}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <Keypad value={text} onChange={setText} />
                <Button
                  size='lg'
                  className='w-full'
                  disabled={!isReady}
                  onClick={() => setStep('review')}
                >
                  Check the order
                </Button>
              </div>
            )}
            {step === 'review' && (
              <div className='flex flex-1 flex-col gap-4 px-4 pb-4'>
                <div className='flex flex-1 flex-col justify-center gap-5'>
                  <p className='text-center text-2xl font-semibold text-balance tabular-nums'>
                    {orderWordsOf(order)}
                  </p>
                  <div className='bg-foreground/[0.03] rounded-lg px-4 py-3'>
                    <dl className='flex flex-col'>
                      <FigureRow label='Shares'>{quantity}</FigureRow>
                      <FigureRow label='Price now'>
                        {figureOf(price, 2)}
                      </FigureRow>
                      <FigureRow label='Fee'>{moneyOf(feeOf(order))}</FigureRow>
                      <FigureRow
                        label={TOTAL_LABELS[side]}
                        className='text-sm font-semibold'
                      >
                        {moneyOf(totalOf(order))}
                      </FigureRow>
                    </dl>
                  </div>
                  <p className='text-muted-foreground text-center text-xs text-pretty'>
                    The price keeps moving until you confirm.
                  </p>
                </div>
                <HoldButton
                  label={`Hold to ${side}`}
                  disabled={!isReady}
                  onComplete={confirm}
                />
              </div>
            )}
            {isDone && (
              <div className='flex flex-1 flex-col gap-4 px-4 pb-4'>
                <div className='flex flex-1 flex-col items-center justify-center gap-3 text-center'>
                  <DrawnCheck tone='success' label='Done' />
                  <p className='text-lg font-semibold tabular-nums'>
                    {orderWordsOf(doneOrder)}
                  </p>
                  <p className='text-muted-foreground text-[13px] tabular-nums'>
                    {`Filled at ${figureOf(doneOrder.price, 2)}. ${heldWordsOf(heldOf(wallet, symbol))}.`}
                  </p>
                </div>
                <Button
                  size='lg'
                  className='w-full'
                  onClick={() => setStep('pick')}
                >
                  Back to the list
                </Button>
              </div>
            )}
          </div>
        </StepSwap>
        <LiveRegion message={spoken} />
      </section>
    </div>
  );
}
