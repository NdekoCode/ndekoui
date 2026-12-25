'use client';

import { useState } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';
import {
  figureOf,
  moneyOf,
  percentChangeOf,
  signedPercentOf,
} from '@/registry/ndeko/ui/sparkline';

import { centsOf, listingOf } from './_parts/market';
import { FigureRow, Panel, SIMULATED } from './_parts/panel';

const LISTING = listingOf('KAIO');

const SYMBOL = LISTING.symbol;

const LAST = LISTING.price;

const SHARES_PER_CONTRACT = 100;

const STRIKE_STEP = 2.5;

const STRIKE_COUNT = 9;

const CHAIN_GRID =
  'grid grid-cols-[minmax(0,1fr)_4.5rem_minmax(0,1fr)] items-stretch text-[13px] tabular-nums';

const PRICE_CELL =
  'focus-visible:ring-ring/25 hover:bg-foreground/[0.05] aria-pressed:bg-primary/10 aria-pressed:text-foreground flex h-9 min-w-0 cursor-pointer items-center justify-between gap-2 px-4 outline-none transition-colors duration-150 focus-visible:ring-[3px] focus-visible:ring-inset';

const IN_THE_MONEY = 'bg-foreground/[0.035]';

type Expiry = 'week' | 'month' | 'quarter';

const EXPIRY_LABELS: Record<Expiry, string> = {
  week: 'Jan 2',
  month: 'Jan 16',
  quarter: 'Mar 20',
};

const EXPIRY_DAYS: Record<Expiry, number> = {
  week: 15,
  month: 29,
  quarter: 92,
};

const EXPIRY_SEGMENTS: readonly Segment<Expiry>[] = [
  { value: 'week', label: EXPIRY_LABELS.week },
  { value: 'month', label: EXPIRY_LABELS.month },
  { value: 'quarter', label: EXPIRY_LABELS.quarter },
];

type Contract = {
  right: 'call' | 'put';
  strike: number;
};

const FIRST_CONTRACT: Contract = { right: 'call', strike: 95 };

function strikesOf(last: number) {
  const nearest = Math.round(last / STRIKE_STEP) * STRIKE_STEP;
  const half = Math.floor(STRIKE_COUNT / 2);
  const lowest = nearest - half * STRIKE_STEP;
  return Array.from(
    { length: STRIKE_COUNT },
    (_, place) => lowest + place * STRIKE_STEP
  );
}

const STRIKES = strikesOf(LAST);

const FIRST_STRIKE_ABOVE = STRIKES.find((strike) => strike >= LAST);

function innerValueOf({ right, strike }: Contract) {
  if (right === 'call') {
    return Math.max(LAST - strike, 0);
  }
  return Math.max(strike - LAST, 0);
}

function premiumOf(contract: Contract, days: number) {
  const spread = LAST * 0.42 * Math.sqrt(days / 365);
  const distance = (contract.strike - LAST) / spread;
  const timeValue = spread * 0.4 * Math.exp(-0.5 * distance * distance);
  const premium = centsOf(innerValueOf(contract) + timeValue);
  return Math.max(premium, 0.01);
}

function isSameContract(left: Contract, right: Contract) {
  return left.right === right.right && left.strike === right.strike;
}

function needWordsOf({ right, strike }: Contract, premium: number) {
  let side = 'above';
  let breakEven = strike + premium;
  if (right === 'put') {
    side = 'below';
    breakEven = strike - premium;
  }
  const price = figureOf(breakEven, 2);
  const move = signedPercentOf(percentChangeOf(LAST, breakEven));
  return `Pays off ${side} ${price} at expiry, a move of ${move} from here.`;
}

type ContractCellProps = {
  contract: Contract;
  days: number;
  isPicked: boolean;
  onPick: (contract: Contract) => void;
};

function ContractCell({ contract, days, isPicked, onPick }: ContractCellProps) {
  const premium = premiumOf(contract, days);
  const inner = innerValueOf(contract);
  const isInside = inner > 0;
  const premiumText = figureOf(premium, 2);
  const strikeText = figureOf(contract.strike, 2);

  return (
    <button
      type='button'
      aria-pressed={isPicked}
      aria-label={`${strikeText} ${contract.right} at ${premiumText}`}
      className={cn(PRICE_CELL, isInside && IN_THE_MONEY)}
      onClick={() => onPick(contract)}
    >
      <span className='font-medium'>{premiumText}</span>
      <span className='text-muted-foreground text-xs'>
        {figureOf(premium - inner, 2)}
      </span>
    </button>
  );
}

export default function Trading18() {
  const [expiry, setExpiry] = useState<Expiry>('month');
  const [picked, setPicked] = useState(FIRST_CONTRACT);
  const days = EXPIRY_DAYS[expiry];
  const premium = premiumOf(picked, days);
  const contractCost = moneyOf(premium * SHARES_PER_CONTRACT);

  const cellOf = (contract: Contract) => (
    <ContractCell
      contract={contract}
      days={days}
      isPicked={isSameContract(contract, picked)}
      onPick={setPicked}
    />
  );

  return (
    <Panel
      title={`${SYMBOL} options`}
      note={SIMULATED}
      className='max-w-lg'
      actions={
        <Segments
          value={expiry}
          segments={EXPIRY_SEGMENTS}
          label='Expiry'
          onValueChange={setExpiry}
        />
      }
    >
      <div className={cn(CHAIN_GRID, 'text-muted-foreground pb-1 text-xs')}>
        <span className='flex justify-between px-4'>
          <span>Call</span>
          <span>Time value</span>
        </span>
        <span className='text-center'>Strike</span>
        <span className='flex justify-between px-4'>
          <span>Put</span>
          <span>Time value</span>
        </span>
      </div>
      <div role='group' aria-label='Contracts by strike'>
        {STRIKES.map((strike) => (
          <div key={strike}>
            {strike === FIRST_STRIKE_ABOVE && (
              <p className='text-primary-ink flex h-6 items-center gap-2 px-4 text-xs font-medium tabular-nums'>
                <span
                  aria-hidden='true'
                  className='bg-primary/30 h-px flex-1'
                />
                {`${SYMBOL} at ${figureOf(LAST, 2)}`}
                <span
                  aria-hidden='true'
                  className='bg-primary/30 h-px flex-1'
                />
              </p>
            )}
            <div className={CHAIN_GRID}>
              {cellOf({ right: 'call', strike })}
              <span className='flex items-center justify-center font-medium'>
                {figureOf(strike, 2)}
              </span>
              {cellOf({ right: 'put', strike })}
            </div>
          </div>
        ))}
      </div>
      <div
        aria-live='polite'
        className='bg-foreground/[0.03] m-3 rounded-lg p-3'
      >
        <p className='text-[13px] font-medium tabular-nums'>
          {`${SYMBOL} ${figureOf(picked.strike, 2)} ${picked.right}, ${EXPIRY_LABELS[expiry]}`}
        </p>
        <dl className='mt-1 flex flex-col'>
          <FigureRow label='One contract, 100 shares'>{contractCost}</FigureRow>
          <FigureRow label='Most a buyer can lose'>{contractCost}</FigureRow>
        </dl>
        <p className='text-muted-foreground mt-1 text-xs text-pretty tabular-nums'>
          {needWordsOf(picked, premium)}
        </p>
      </div>
    </Panel>
  );
}
