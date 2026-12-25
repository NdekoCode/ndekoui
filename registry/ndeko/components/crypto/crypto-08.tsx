'use client';

import { useEffect, useState } from 'react';

import {
  CheckIcon,
  ClockIcon,
  LoaderCircleIcon,
  XIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { AddressText } from '@/registry/ndeko/ui/address-text';
import { Button } from '@/registry/ndeko/ui/button';
import { Fold } from '@/registry/ndeko/ui/chat-motion';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import { Progress } from '@/registry/ndeko/ui/progress';
import { TokenMark } from '@/registry/ndeko/ui/token-mark';

import { Callout, Panel } from './_parts/panel';

const TICK_MS = 650;

const NEEDED = 12;

const FAILS_AT = 2;

const TRANSACTION_ID = 'txsb37p52788b5f3336w8e6adyh7puh3dxykddn2';

const STAGES = ['Signed in your wallet', 'Seen by the network', 'Confirmed'];

const DOT =
  'relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full text-xs [&>svg]:size-3.5';

type StageState = 'waiting' | 'current' | 'done' | 'failed';

const DOT_CLASS: Record<StageState, string> = {
  waiting: 'bg-muted text-muted-foreground',
  current: 'bg-primary/10 text-primary-ink',
  done: 'bg-success/15 text-success-foreground',
  failed: 'bg-destructive/10 text-destructive-ink',
};

const DOT_ICON: Record<StageState, React.ReactNode> = {
  waiting: <ClockIcon />,
  current: <LoaderCircleIcon className='animate-spin' />,
  done: <CheckIcon />,
  failed: <XIcon />,
};

type Tracking = {
  ticks: number;
  hasLowFee: boolean;
};

const NORMAL_START: Tracking = { ticks: 0, hasLowFee: false };

const LOW_FEE_START: Tracking = { ticks: 0, hasLowFee: true };

function isFailed({ ticks, hasLowFee }: Tracking) {
  return hasLowFee && ticks >= FAILS_AT;
}

function confirmationsOf({ ticks }: Tracking) {
  const confirmations = Math.max(ticks - 1, 0);
  return Math.min(confirmations, NEEDED);
}

function isFinal(tracking: Tracking) {
  return confirmationsOf(tracking) === NEEDED;
}

function currentStageOf({ ticks }: Tracking) {
  if (ticks === 0) {
    return 1;
  }
  return 2;
}

function stageStateOf(tracking: Tracking, index: number): StageState {
  const current = currentStageOf(tracking);
  const isDone = index < current || isFinal(tracking);
  if (isDone) {
    return 'done';
  }
  if (index > current) {
    return 'waiting';
  }
  if (isFailed(tracking)) {
    return 'failed';
  }
  return 'current';
}

function stageHintOf(tracking: Tracking, index: number, state: StageState) {
  if (state === 'failed') {
    return 'The network dropped it';
  }
  if (index === 0) {
    return '14:02, fee limit $1.24';
  }
  if (index === 1) {
    if (state === 'done') {
      return '14:02, block 8,204,117';
    }
    return 'Waiting for a block';
  }
  if (state === 'waiting') {
    return 'Final after 12 confirmations';
  }
  return `${confirmationsOf(tracking)} of ${NEEDED} confirmations`;
}

function headlineOf(tracking: Tracking) {
  if (isFailed(tracking)) {
    return 'This transaction failed';
  }
  if (isFinal(tracking)) {
    return 'This transaction is final';
  }
  return 'On its way';
}

type StageRowProps = {
  tracking: Tracking;
  index: number;
  name: string;
};

function StageRow({ tracking, index, name }: StageRowProps) {
  const state = stageStateOf(tracking, index);

  return (
    <li className='group/stage relative flex gap-3 pb-4 last:pb-0'>
      <span
        aria-hidden='true'
        className='bg-border absolute start-3 top-6 bottom-0 w-px -translate-x-1/2 group-last/stage:hidden'
      />
      <span aria-hidden='true' className={cn(DOT, DOT_CLASS[state])}>
        {DOT_ICON[state]}
      </span>
      <div className='flex min-w-0 flex-col pt-0.5'>
        <span className='text-[13px] font-medium'>{name}</span>
        <span className='text-muted-foreground text-xs tabular-nums'>
          {stageHintOf(tracking, index, state)}
        </span>
      </div>
    </li>
  );
}

export default function Crypto08() {
  const [tracking, setTracking] = useState(NORMAL_START);
  const hasFailed = isFailed(tracking);
  const isRunning = !hasFailed && !isFinal(tracking);
  const progress = (confirmationsOf(tracking) / NEEDED) * 100;
  const headline = headlineOf(tracking);

  useEffect(() => {
    if (!isRunning) {
      return;
    }
    const next = { ...tracking, ticks: tracking.ticks + 1 };
    const timer = setTimeout(() => setTracking(next), TICK_MS);
    return () => clearTimeout(timer);
  }, [tracking, isRunning]);

  return (
    <Panel
      title={headline}
      hint='2.5 TRN to Studio rent'
      action={<TokenMark seed='TRN' badge='tarnway' />}
    >
      <Progress value={progress} aria-label='Confirmations' />
      <ol className='flex flex-col'>
        {STAGES.map((name, index) => (
          <StageRow key={name} tracking={tracking} index={index} name={name} />
        ))}
      </ol>
      <div className='flex items-center justify-between gap-3 text-[13px]'>
        <span className='text-muted-foreground'>Transaction</span>
        <AddressText
          value={TRANSACTION_ID}
          copyLabel='Copy the transaction id'
        />
      </div>
      <Fold open={hasFailed}>
        <Callout tone='danger'>
          The fee was too low to be picked up. The amount never left your
          wallet.
        </Callout>
      </Fold>
      <div className='flex gap-2'>
        {hasFailed && (
          <Button
            type='button'
            className='flex-1'
            onClick={() => setTracking(NORMAL_START)}
          >
            Send again with a normal fee
          </Button>
        )}
        {!hasFailed && (
          <>
            <Button
              type='button'
              variant='outline'
              className='flex-1'
              disabled={isRunning}
              onClick={() => setTracking(NORMAL_START)}
            >
              Replay
            </Button>
            <Button
              type='button'
              variant='ghost'
              className='flex-1'
              disabled={isRunning}
              onClick={() => setTracking(LOW_FEE_START)}
            >
              Replay with a low fee
            </Button>
          </>
        )}
      </div>
      <LiveRegion message={headline} />
    </Panel>
  );
}
