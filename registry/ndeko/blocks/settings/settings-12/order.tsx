'use client';

import { MinusIcon, PlusIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { RadioGroup, RadioGroupItem } from '@/registry/ndeko/ui/radio-group';
import { Segments } from '@/registry/ndeko/ui/segments';

import {
  addSeat,
  canAddSeat,
  canRemoveSeat,
  changeDraft,
  discard,
  dueOf,
  isChanged,
  linesOf,
  moneyOf,
  monthCentsOf,
  pay,
  payLabelOf,
  PLAN_INFO,
  PLANS,
  removeSeat,
  seatCentsOf,
  type BillingProps,
  type Plan,
} from './model';

const PLAN =
  'has-[:focus-visible]:ring-ring/25 flex cursor-pointer items-center gap-3 rounded-lg px-3 py-3 transition-colors duration-150 has-[:focus-visible]:ring-[3px]';

type Cycle = 'monthly' | 'yearly';

const CYCLES: readonly { value: Cycle; label: string }[] = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly, 20% less' },
];

function planLookOf(isChosen: boolean) {
  if (isChosen) {
    return 'bg-primary/10';
  }
  return 'hover:bg-foreground/[0.04]';
}

function cycleOf(isYearly: boolean): Cycle {
  if (isYearly) {
    return 'yearly';
  }
  return 'monthly';
}

type PlanRowProps = {
  plan: Plan;
  seatCents: number;
  isCurrent: boolean;
  isChosen: boolean;
};

function PlanRow({ plan, seatCents, isCurrent, isChosen }: PlanRowProps) {
  const { label, hint } = PLAN_INFO[plan];

  return (
    <label className={cn(PLAN, planLookOf(isChosen))}>
      <RadioGroupItem value={plan} aria-label={label} />
      <span className='min-w-0 flex-1'>
        <span className='flex items-center gap-2 text-[13px] font-medium'>
          {label}
          {isCurrent && <Badge variant='secondary'>Yours</Badge>}
        </span>
        <span className='text-muted-foreground block truncate text-xs'>
          {hint}
        </span>
      </span>
      <span className='shrink-0 text-right text-[13px] font-medium tabular-nums'>
        {moneyOf(seatCents)}
        <span className='text-muted-foreground block text-xs font-normal'>
          each seat
        </span>
      </span>
    </label>
  );
}

export function OrderForm({ billing, setBilling }: BillingProps) {
  const { current, draft, isPaying } = billing;

  function changeCycle(cycle: Cycle) {
    const isYearly = cycle === 'yearly';
    setBilling((now) => changeDraft(now, { isYearly }));
  }

  return (
    <div inert={isPaying} className='flex flex-col gap-5'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <h2 className='text-sm font-medium'>Plan</h2>
        <Segments
          label='Paid'
          value={cycleOf(draft.isYearly)}
          segments={CYCLES}
          onValueChange={changeCycle}
        />
      </div>
      <RadioGroup
        aria-label='Plan'
        value={draft.plan}
        onValueChange={(plan: Plan) =>
          setBilling((now) => changeDraft(now, { plan }))
        }
        className='-mx-3 flex flex-col gap-0.5'
      >
        {PLANS.map((plan) => (
          <PlanRow
            key={plan}
            plan={plan}
            seatCents={seatCentsOf({ ...draft, plan })}
            isCurrent={current.plan === plan}
            isChosen={draft.plan === plan}
          />
        ))}
      </RadioGroup>
      <div className='flex items-center justify-between gap-3'>
        <div>
          <p className='text-[13px] font-medium'>Seats</p>
          <p className='text-muted-foreground text-xs'>
            6 people use one today
          </p>
        </div>
        <div
          role='group'
          aria-label='Seats'
          className='flex items-center gap-1'
        >
          <Button
            variant='outline'
            size='icon-sm'
            disabled={!canRemoveSeat(billing)}
            aria-label='Remove a seat'
            onClick={() => setBilling(removeSeat)}
          >
            <MinusIcon />
          </Button>
          <output
            aria-live='polite'
            className='w-10 text-center text-sm font-semibold tabular-nums'
          >
            {draft.seats}
          </output>
          <Button
            variant='outline'
            size='icon-sm'
            disabled={!canAddSeat(billing)}
            aria-label='Add a seat'
            onClick={() => setBilling(addSeat)}
          >
            <PlusIcon />
          </Button>
        </div>
      </div>
    </div>
  );
}

function ChangeSummary({ billing, setBilling }: BillingProps) {
  const { isPaying } = billing;

  return (
    <>
      <dl className='flex flex-col gap-2 text-[13px] transition-opacity duration-200 starting:opacity-0'>
        {linesOf(billing).map(({ label, cents }) => (
          <div key={label} className='flex justify-between gap-3'>
            <dt className='text-muted-foreground'>{label}</dt>
            <dd className='tabular-nums'>{moneyOf(cents)}</dd>
          </div>
        ))}
        <div className='flex justify-between gap-3 font-medium'>
          <dt>Due today</dt>
          <dd className='tabular-nums'>{moneyOf(dueOf(billing))}</dd>
        </div>
      </dl>
      <div className='flex flex-col gap-1.5'>
        <Button
          disabled={isPaying}
          aria-busy={isPaying}
          onClick={() => setBilling(pay)}
        >
          {payLabelOf(billing)}
        </Button>
        <Button
          variant='ghost'
          disabled={isPaying}
          onClick={() => setBilling(discard)}
        >
          Keep my plan
        </Button>
      </div>
    </>
  );
}

export function Summary({ billing, setBilling }: BillingProps) {
  const hasChanges = isChanged(billing);

  return (
    <div className='bg-foreground/[0.03] flex flex-col gap-4 rounded-lg p-4'>
      <div>
        <p className='text-muted-foreground text-xs'>Each month</p>
        <p className='text-2xl font-semibold tabular-nums'>
          {moneyOf(monthCentsOf(billing.draft))}
        </p>
      </div>
      {hasChanges && (
        <ChangeSummary billing={billing} setBilling={setBilling} />
      )}
      {!hasChanges && (
        <p className='text-muted-foreground text-xs text-pretty'>
          Next payment on 1 January. Change the plan or the seats to see what is
          due today.
        </p>
      )}
    </div>
  );
}
