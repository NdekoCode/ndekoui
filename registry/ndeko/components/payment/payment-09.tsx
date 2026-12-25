'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { MotionNumber } from '@/components/core/motion-number';
import { countOf } from '@/registry/ndeko/lib/words';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Fold } from '@/registry/ndeko/ui/chat-motion';
import { MorphButton } from '@/registry/ndeko/ui/morph-button';
import { RadioGroup, RadioGroupItem } from '@/registry/ndeko/ui/radio-group';
import { Slider } from '@/registry/ndeko/ui/slider';

import { MONEY, moneyOfCents } from './_parts/money';
import { DetailRow, Panel, morphStateOf, useWork } from './_parts/panel';

const CHANGE_MS = 1200;

const CYCLE_DAYS = 30;

const THUMB_LABELS = ['Days left'];

const ROW =
  'bg-foreground/[0.03] has-data-checked:bg-foreground/[0.07] flex cursor-pointer items-center gap-3 rounded-lg p-3 transition-colors duration-150';

type PlanId = 'solo' | 'studio' | 'fleet';

type Plan = {
  name: string;
  detail: string;
  cents: number;
};

const PLANS: Record<PlanId, Plan> = {
  solo: { name: 'Solo', detail: '1 person, 5 projects', cents: 1_200 },
  studio: { name: 'Studio', detail: '8 people, 40 projects', cents: 2_900 },
  fleet: {
    name: 'Fleet',
    detail: '50 people, no project limit',
    cents: 7_900,
  },
};

const PLAN_IDS: readonly PlanId[] = ['solo', 'studio', 'fleet'];

function partOf(cents: number, days: number) {
  return Math.round((cents * days) / CYCLE_DAYS);
}

function noteOf(keptCredit: number) {
  if (keptCredit > 0) {
    return `Nothing to pay today. ${moneyOfCents(keptCredit)} is taken off your next bill.`;
  }
  return 'You pay only for the days that are left.';
}

export default function Payment09() {
  const [currentId, setCurrentId] = useState<PlanId>('studio');
  const [pickedId, setPickedId] = useState<PlanId>('fleet');
  const [days, setDays] = useState<readonly number[]>([18]);
  const [daysLeft] = days;
  const dayWords = countOf(daysLeft, 'day');
  const current = PLANS[currentId];
  const next = PLANS[pickedId];
  const isSame = currentId === pickedId;
  const credit = partOf(current.cents, daysLeft);
  const charge = partOf(next.cents, daysLeft);
  const due = Math.max(charge - credit, 0);
  const keptCredit = Math.max(credit - charge, 0);
  const nextBill = Math.max(next.cents - keptCredit, 0);

  let action = `Change to ${next.name}`;
  if (isSame) {
    action = 'This is your plan';
  }

  const changing = useWork(CHANGE_MS, () => {
    setCurrentId(pickedId);
    toast.success('Plan changed');
  });

  return (
    <Panel
      title='Change the plan'
      hint={`Billed on the 1st, ${dayWords} left in this month`}
    >
      <RadioGroup
        aria-label='Plan'
        className='flex flex-col gap-1.5'
        value={pickedId}
        disabled={changing.isWorking}
        onValueChange={(id: PlanId) => setPickedId(id)}
      >
        {PLAN_IDS.map((id) => (
          <label key={id} className={ROW}>
            <RadioGroupItem value={id} />
            <span className='flex min-w-0 flex-1 flex-col'>
              <span className='flex items-center gap-2 text-[13px] font-medium'>
                {PLANS[id].name}
                {id === currentId && <Badge variant='secondary'>Current</Badge>}
              </span>
              <span className='text-muted-foreground text-xs text-pretty'>
                {PLANS[id].detail}
              </span>
            </span>
            <span className='text-[13px] tabular-nums'>
              {moneyOfCents(PLANS[id].cents)}
              <span className='text-muted-foreground'> a month</span>
            </span>
          </label>
        ))}
      </RadioGroup>
      <div className='flex flex-col gap-2.5'>
        <div className='flex items-baseline justify-between text-[13px]'>
          <span className='text-muted-foreground'>
            Days left when you change
          </span>
          <span className='tabular-nums'>
            {daysLeft} of {CYCLE_DAYS}
          </span>
        </div>
        <Slider
          value={days}
          min={1}
          max={CYCLE_DAYS}
          step={1}
          thumbLabels={THUMB_LABELS}
          disabled={changing.isWorking}
          onValueChange={(value) => setDays(value as readonly number[])}
        />
      </div>
      <Fold open={!isSame}>
        <div className='bg-foreground/[0.03] flex flex-col gap-2 rounded-lg p-3'>
          <DetailRow label={`${next.name}, ${dayWords}`}>
            {moneyOfCents(charge)}
          </DetailRow>
          <DetailRow label={`${current.name}, not used`}>
            {moneyOfCents(-credit)}
          </DetailRow>
          <DetailRow label='Due today'>
            <MotionNumber
              value={due / 100}
              format={MONEY}
              className='font-medium'
            />
          </DetailRow>
          <DetailRow label='Next bill, on the 1st'>
            {moneyOfCents(nextBill)}
          </DetailRow>
          <p className='text-muted-foreground pt-1 text-xs text-pretty'>
            {noteOf(keptCredit)}
          </p>
        </div>
      </Fold>
      <MorphButton
        type='button'
        state={morphStateOf(changing.isWorking)}
        labels={{ idle: action, busy: 'Changing the plan', done: 'Changed' }}
        size='lg'
        className='w-full'
        disabled={isSame}
        onClick={changing.start}
      />
    </Panel>
  );
}
