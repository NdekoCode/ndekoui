'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { DownloadIcon, LockIcon } from '@/registry/ndeko/lib/icons';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { MorphButton } from '@/registry/ndeko/ui/morph-button';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';

import { moneyOfCents } from './_parts/money';
import {
  Callout,
  DetailRow,
  Panel,
  morphStateOf,
  useWork,
} from './_parts/panel';

const PAY_MS = 1400;

const TAX_PERCENT = 8;

const LINES = [
  { name: 'Brand workshop', detail: '2 days at $640', cents: 128_000 },
  { name: 'Icon set', detail: '48 icons', cents: 72_000 },
  { name: 'Print proofs', detail: '3 rounds', cents: 13_500 },
];

function subtotalOf() {
  let subtotal = 0;
  for (const line of LINES) {
    subtotal += line.cents;
  }
  return subtotal;
}

const SUBTOTAL = subtotalOf();

const TAX = Math.round((SUBTOTAL * TAX_PERCENT) / 100);

const TOTAL = SUBTOTAL + TAX;

type Choice = 'full' | 'half';

const CHOICES: readonly Segment<Choice>[] = [
  { value: 'full', label: 'Pay in full' },
  { value: 'half', label: 'Pay half now' },
];

function dueNow(choice: Choice, paid: number) {
  const left = TOTAL - paid;
  const paysHalf = choice === 'half' && paid === 0;
  if (paysHalf) {
    return Math.ceil(left / 2);
  }
  return left;
}

type InvoiceState = {
  label: string;
  variant: 'warning' | 'info' | 'success';
};

function stateOf(paid: number): InvoiceState {
  if (paid === 0) {
    return { label: 'Due in 5 days', variant: 'warning' };
  }
  if (paid < TOTAL) {
    return { label: 'Half paid', variant: 'info' };
  }
  return { label: 'Paid', variant: 'success' };
}

export default function Payment06() {
  const [choice, setChoice] = useState<Choice>('full');
  const [paid, setPaid] = useState(0);
  const isUnpaid = paid === 0;
  const isSettled = paid >= TOTAL;
  const due = dueNow(choice, paid);
  const state = stateOf(paid);

  const paying = useWork(PAY_MS, () => {
    setPaid(paid + due);
    toast.success('Payment received');
  });

  function changeChoice(next: Choice) {
    if (!paying.isWorking) {
      setChoice(next);
    }
  }

  return (
    <Panel
      title='Invoice 0147'
      hint='From Studio Marram to Fieldnote'
      action={<Badge variant={state.variant}>{state.label}</Badge>}
    >
      <ul className='flex flex-col gap-3'>
        {LINES.map((line) => (
          <li
            key={line.name}
            className='flex items-baseline justify-between gap-4'
          >
            <div className='flex min-w-0 flex-col'>
              <span className='truncate text-[13px] font-medium'>
                {line.name}
              </span>
              <span className='text-muted-foreground text-xs'>
                {line.detail}
              </span>
            </div>
            <span className='text-[13px] tabular-nums'>
              {moneyOfCents(line.cents)}
            </span>
          </li>
        ))}
      </ul>
      <div className='bg-foreground/[0.03] flex flex-col gap-2 rounded-lg p-3'>
        <DetailRow label='Subtotal'>{moneyOfCents(SUBTOTAL)}</DetailRow>
        <DetailRow label={`Tax, ${TAX_PERCENT}%`}>
          {moneyOfCents(TAX)}
        </DetailRow>
        <DetailRow label='Total'>
          <span className='font-medium'>{moneyOfCents(TOTAL)}</span>
        </DetailRow>
        {!isUnpaid && (
          <DetailRow label='Already paid'>{moneyOfCents(paid)}</DetailRow>
        )}
      </div>
      {isSettled && (
        <>
          <Callout tone='success'>
            This invoice is settled. Thank you for paying on time.
          </Callout>
          <div className='flex gap-2'>
            <Button
              type='button'
              variant='outline'
              className='flex-1'
              onClick={() => toast('The receipt would download here')}
            >
              <DownloadIcon />
              Download the receipt
            </Button>
            <Button type='button' variant='ghost' onClick={() => setPaid(0)}>
              Start over
            </Button>
          </div>
        </>
      )}
      {isUnpaid && (
        <Segments
          value={choice}
          segments={CHOICES}
          label='How much to pay now'
          className='w-full'
          itemClassName='flex-1'
          onValueChange={changeChoice}
        />
      )}
      {!isSettled && (
        <MorphButton
          type='button'
          state={morphStateOf(paying.isWorking)}
          labels={{
            idle: `Pay ${moneyOfCents(due)}`,
            busy: 'Paying',
            done: 'Paid',
          }}
          idleIcon={<LockIcon />}
          size='lg'
          className='w-full'
          onClick={paying.start}
        />
      )}
    </Panel>
  );
}
