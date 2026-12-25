'use client';

import { useState } from 'react';

import { MotionNumber } from '@/components/core/motion-number';
import { Button } from '@/registry/ndeko/ui/button';
import { MorphButton } from '@/registry/ndeko/ui/morph-button';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';
import { Slider } from '@/registry/ndeko/ui/slider';

import { Confirm } from './_parts/confirm';
import {
  Callout,
  DetailRow,
  Illustrative,
  Outcome,
  Panel,
  morphStateOf,
  useWork,
} from './_parts/panel';
import { amountOf, tokenAmountOf, tokenOf, usdOf } from './_parts/wallet';

const STAKE_MS = 1200;

const TOKEN = tokenOf('TRN');

type LockId = 'flexible' | 'quarter' | 'year';

type Lock = {
  months: number;
  rate: number;
  exit: string;
};

const LOCKS: Record<LockId, Lock> = {
  flexible: {
    months: 12,
    rate: 1.8,
    exit: 'Leave when you want, paid out in 2 days',
  },
  quarter: {
    months: 3,
    rate: 2.6,
    exit: 'Locked for 3 months, then paid out in 2 days',
  },
  year: {
    months: 12,
    rate: 3.9,
    exit: 'Locked for 12 months, no early exit',
  },
};

const LOCK_SEGMENTS: readonly Segment<LockId>[] = [
  { value: 'flexible', label: 'Flexible' },
  { value: 'quarter', label: '3 months' },
  { value: 'year', label: '12 months' },
];

const THUMB_LABELS = ['Amount to stake'];

function rewardOf(amount: number, lock: Lock) {
  const years = lock.months / 12;
  const yearly = (amount * lock.rate) / 100;
  return yearly * years;
}

function stakeLabelOf(amount: number) {
  if (amount <= 0) {
    return 'Choose an amount';
  }
  return `Stake ${tokenAmountOf(amount, 'TRN')}`;
}

export default function Crypto12() {
  const [amounts, setAmounts] = useState<readonly number[]>([10]);
  const [picked, setPicked] = useState<LockId>('flexible');
  const [isAsking, setIsAsking] = useState(false);
  const [isStaked, setIsStaked] = useState(false);
  const staking = useWork(STAKE_MS, () => setIsStaked(true));
  const [amount] = amounts;
  const amountWords = tokenAmountOf(amount, 'TRN');
  const lock = LOCKS[picked];
  const reward = rewardOf(amount, lock);

  function changeLock(next: LockId) {
    if (!staking.isWorking) {
      setPicked(next);
    }
  }

  if (isStaked) {
    return (
      <Panel title='Stake TRN'>
        <Outcome
          tone='success'
          title='Your stake is active'
          text={`${amountWords} is staked. ${lock.exit}.`}
        >
          <Button
            type='button'
            variant='outline'
            onClick={() => setIsStaked(false)}
          >
            Stake more
          </Button>
        </Outcome>
      </Panel>
    );
  }

  return (
    <Panel
      title='Stake TRN'
      hint='Lock tokens to help run the network and earn a share of its fees.'
    >
      <Segments
        value={picked}
        segments={LOCK_SEGMENTS}
        label='Lock period'
        onValueChange={changeLock}
      />
      <div className='flex flex-col gap-3'>
        <div className='flex items-baseline justify-between gap-3'>
          <span className='text-muted-foreground text-[13px]'>Amount</span>
          <MotionNumber
            value={amount}
            suffix=' TRN'
            className='text-2xl font-semibold tabular-nums'
          />
        </div>
        <Slider
          value={amounts}
          min={0}
          max={TOKEN.balance}
          step={0.5}
          thumbLabels={THUMB_LABELS}
          disabled={staking.isWorking}
          onValueChange={(next) => setAmounts(next as readonly number[])}
        />
        <p className='text-muted-foreground text-xs tabular-nums'>
          {amountOf(TOKEN.balance)} TRN available
        </p>
      </div>
      <div className='bg-foreground/[0.03] flex flex-col gap-2 rounded-lg p-3'>
        <DetailRow label={`Estimated over ${lock.months} months`}>
          <span className='font-medium'>{tokenAmountOf(reward, 'TRN')}</span>
        </DetailRow>
        <DetailRow label='Worth today'>{usdOf(reward * TOKEN.price)}</DetailRow>
        <DetailRow label='Current rate'>
          {lock.rate.toFixed(1)}% a year, can change at any time
        </DetailRow>
      </div>
      <Callout>
        The reward is an estimate, never a promise. The price of TRN can fall
        while your tokens are locked.
      </Callout>
      <MorphButton
        type='button'
        state={morphStateOf(staking.isWorking)}
        labels={{
          idle: stakeLabelOf(amount),
          busy: 'Staking',
          done: 'Staked',
        }}
        size='lg'
        className='w-full'
        disabled={amount <= 0}
        onClick={() => setIsAsking(true)}
      />
      <Illustrative text='Illustrative rates and prices' />
      <Confirm
        isOpen={isAsking}
        title='Lock these tokens?'
        text={`${amountWords} leaves your available balance. ${lock.exit}.`}
        action='Lock and stake'
        onClose={() => setIsAsking(false)}
        onConfirm={staking.start}
      />
    </Panel>
  );
}
