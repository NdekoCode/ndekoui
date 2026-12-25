'use client';

import { useState } from 'react';

import { MotionNumber } from '@/components/core/motion-number';
import { Button } from '@/registry/ndeko/ui/button';
import { Fold } from '@/registry/ndeko/ui/chat-motion';
import { MorphButton } from '@/registry/ndeko/ui/morph-button';
import { RadioGroup, RadioGroupItem } from '@/registry/ndeko/ui/radio-group';
import { TokenMark } from '@/registry/ndeko/ui/token-mark';

import {
  Callout,
  DetailRow,
  Illustrative,
  Outcome,
  Panel,
  morphStateOf,
  orbToneOf,
  useWork,
} from './_parts/panel';
import { MONEY, usdOf } from './_parts/wallet';

const CONFIRM_MS = 1400;

const SENT_USD = 602.5;

const BALANCE_USD = 605;

const CHOICE =
  'bg-foreground/[0.03] has-data-checked:bg-foreground/[0.07] flex cursor-pointer items-center gap-3 rounded-lg p-3 transition-colors duration-150';

type SpeedId = 'slow' | 'normal' | 'fast';

type Speed = {
  name: string;
  wait: string;
  feeUsd: number;
};

const SPEEDS: Record<SpeedId, Speed> = {
  slow: { name: 'Slow', wait: 'About 10 minutes', feeUsd: 0.42 },
  normal: { name: 'Normal', wait: 'About 2 minutes', feeUsd: 1.24 },
  fast: { name: 'Fast', wait: 'Under 20 seconds', feeUsd: 3.9 },
};

const SPEED_IDS: readonly SpeedId[] = ['slow', 'normal', 'fast'];

function outcomeTitleOf(isSent: boolean) {
  if (isSent) {
    return 'Transaction sent';
  }
  return 'Transaction rejected';
}

function outcomeWordsOf(isSent: boolean, wait: string) {
  if (isSent) {
    return `The network has it. Expected time: ${wait.toLowerCase()}.`;
  }
  return 'Nothing left your wallet and no fee was paid.';
}

export default function Crypto07() {
  const [picked, setPicked] = useState<SpeedId>('normal');
  const [isSent, setIsSent] = useState<boolean | null>(null);
  const confirming = useWork(CONFIRM_MS, () => setIsSent(true));
  const { feeUsd, wait } = SPEEDS[picked];
  const total = SENT_USD + feeUsd;
  const isShort = total > BALANCE_USD;
  const missing = usdOf(total - BALANCE_USD);

  if (isSent !== null) {
    return (
      <Panel title='Review the transaction'>
        <Outcome
          tone={orbToneOf(isSent)}
          title={outcomeTitleOf(isSent)}
          text={outcomeWordsOf(isSent, wait)}
        >
          <Button
            type='button'
            variant='outline'
            onClick={() => setIsSent(null)}
          >
            Back to the review
          </Button>
        </Outcome>
      </Panel>
    );
  }

  return (
    <Panel
      title='Review the transaction'
      hint='Check who gets what before you approve.'
    >
      <div className='flex items-center gap-3'>
        <TokenMark seed='TRN' badge='tarnway' size='lg' />
        <div className='flex min-w-0 flex-col'>
          <span className='text-xl font-semibold tabular-nums'>12.5 TRN</span>
          <span className='text-muted-foreground truncate text-[13px]'>
            to Ines Varga, on Tarnway
          </span>
        </div>
      </div>
      <RadioGroup
        aria-label='Network fee'
        className='flex flex-col gap-1.5'
        value={picked}
        disabled={confirming.isWorking}
        onValueChange={(next: SpeedId) => setPicked(next)}
      >
        {SPEED_IDS.map((id) => (
          <label key={id} className={CHOICE}>
            <RadioGroupItem value={id} />
            <span className='flex min-w-0 flex-1 flex-col'>
              <span className='text-[13px] font-medium'>{SPEEDS[id].name}</span>
              <span className='text-muted-foreground text-xs'>
                {SPEEDS[id].wait}
              </span>
            </span>
            <span className='text-[13px] tabular-nums'>
              {usdOf(SPEEDS[id].feeUsd)}
            </span>
          </label>
        ))}
      </RadioGroup>
      <div className='flex flex-col gap-2'>
        <DetailRow label='Amount'>{usdOf(SENT_USD)}</DetailRow>
        <DetailRow label='Network fee'>{usdOf(feeUsd)}</DetailRow>
        <DetailRow label='Total'>
          <MotionNumber value={total} format={MONEY} className='font-medium' />
        </DetailRow>
      </div>
      <Fold open={isShort}>
        <Callout tone='danger'>
          You are {missing} short with this fee. Choose a slower one or send
          less.
        </Callout>
      </Fold>
      <div className='flex gap-2'>
        <Button
          type='button'
          variant='outline'
          size='lg'
          disabled={confirming.isWorking}
          onClick={() => setIsSent(false)}
        >
          Reject
        </Button>
        <MorphButton
          type='button'
          state={morphStateOf(confirming.isWorking)}
          labels={{
            idle: 'Approve and send',
            busy: 'Approving',
            done: 'Approved',
          }}
          size='lg'
          disabled={isShort}
          className='flex-1'
          onClick={confirming.start}
        />
      </div>
      <Illustrative text='Illustrative prices. An approved transfer cannot be undone.' />
    </Panel>
  );
}
