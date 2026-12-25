'use client';

import { CheckIcon } from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import { Swap } from '@/registry/ndeko/ui/chat-motion';
import { RadioGroup, RadioGroupItem } from '@/registry/ndeko/ui/radio-group';
import { Switch } from '@/registry/ndeko/ui/switch';

import {
  PLANS,
  billLineOf,
  filledCountOf,
  planOf,
  priceOf,
  type Plan,
} from './data';
import { StepTitle } from './parts';
import type { Session } from './session';
import { BackButton } from './steps';

const PLAN =
  'bg-card hairline-ring ring-border hover:ring-foreground/20 has-data-checked:bg-primary/[0.05] has-data-checked:ring-primary/50 has-focus-visible:ring-ring/25 flex cursor-pointer flex-col gap-4 rounded-xl p-4 transition-[background-color,box-shadow,scale] duration-150 has-focus-visible:ring-[3px] active:scale-[0.99] motion-reduce:active:scale-100';

type PlanCardProps = {
  plan: Plan;
  isYearly: boolean;
};

function PlanCard({ plan, isYearly }: PlanCardProps) {
  const price = priceOf(plan, isYearly);

  return (
    <label className={PLAN}>
      <span className='flex items-start justify-between gap-3'>
        <span className='flex flex-col gap-0.5'>
          <span className='text-sm font-medium'>{plan.name}</span>
          <span className='text-muted-foreground text-xs text-pretty'>
            {plan.line}
          </span>
        </span>
        <RadioGroupItem value={plan.id} />
      </span>
      <span className='flex items-baseline gap-1.5'>
        <span className='text-2xl font-semibold tabular-nums'>
          <Swap swapKey={String(price)}>{`$${price}`}</Swap>
        </span>
        <span className='text-muted-foreground text-xs'>a person, a month</span>
      </span>
      <span className='flex flex-col gap-1.5'>
        {plan.features.map((feature) => (
          <span key={feature} className='flex items-center gap-2 text-xs'>
            <CheckIcon className='text-muted-foreground size-3.5' />
            {feature}
          </span>
        ))}
      </span>
    </label>
  );
}

type PlanStepProps = {
  session: Session;
};

export function PlanStep({ session }: PlanStepProps) {
  const { isYearly } = session;
  const people = filledCountOf(session.invites) + 1;
  const chosen = planOf(session.plan);

  return (
    <>
      <StepTitle title='Pick a plan' takesFocus>
        Illustrative prices. You can change plan at any time.
      </StepTitle>
      <label className='flex w-fit cursor-pointer items-center gap-2.5 text-[13px]'>
        <Switch checked={isYearly} onCheckedChange={session.setIsYearly} />
        Pay by the year and save on each month
      </label>
      <RadioGroup
        aria-label='Plan'
        value={session.plan}
        onValueChange={session.setPlan}
        className='grid gap-3 sm:grid-cols-2'
      >
        {PLANS.map((plan) => (
          <PlanCard key={plan.id} plan={plan} isYearly={isYearly} />
        ))}
      </RadioGroup>
      <p aria-live='polite' className='text-[13px] font-medium tabular-nums'>
        {billLineOf(chosen, isYearly, people)}
      </p>
      <div className='flex gap-2'>
        <BackButton session={session} step='invite' />
        <Button size='lg' className='min-w-0 flex-1' onClick={session.prepare}>
          {`Start with ${chosen.name}`}
        </Button>
      </div>
    </>
  );
}
