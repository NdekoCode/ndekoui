'use client';

import { CheckIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { AnimatedSize } from '@/registry/ndeko/ui/animated-size';
import { ErrorPresence } from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';

import {
  canPack,
  packHintOf,
  STAGE_LABELS,
  STEPS,
  withCancelled,
  withDelivered,
  withPacked,
  withReopened,
  withShipped,
  withTrackingDraft,
  type Order,
  type ShopProps,
  type Stage,
} from './model';

const DOT =
  'flex size-5 items-center justify-center rounded-full text-xs font-medium tabular-nums transition-colors duration-200 [&_svg]:size-3';

const BAR =
  'bg-primary block h-full origin-left rounded-full transition-transform duration-300 ease-(--ease-out-strong) motion-reduce:transition-none rtl:origin-right';

const CARD = 'outline-none bg-foreground/[0.035] rounded-xl p-4';

function dotLookOf(isReached: boolean) {
  if (isReached) {
    return 'bg-primary text-primary-foreground';
  }
  return 'bg-foreground/[0.08] text-muted-foreground';
}

function labelLookOf(isReached: boolean) {
  if (isReached) {
    return 'text-foreground text-xs';
  }
  return 'text-muted-foreground text-xs';
}

function barLookOf(isFilled: boolean) {
  if (isFilled) {
    return 'scale-x-100';
  }
  return 'scale-x-0';
}

function currentStepOf(isCurrent: boolean) {
  if (isCurrent) {
    return 'step';
  }
  return undefined;
}

type StepProps = {
  step: Stage;
  place: number;
  // NOTE: The place of the last step reached, or -1 for an order that stopped.
  reached: number;
};

function Step({ step, place, reached }: StepProps) {
  const isReached = place <= reached;
  const isDone = place < reached;

  return (
    <li
      aria-current={currentStepOf(place === reached)}
      className='relative flex flex-col items-center gap-1.5'
    >
      {place > 0 && (
        <span
          aria-hidden='true'
          className='bg-foreground/10 absolute end-[calc(50%+0.875rem)] top-2.5 h-0.5 w-[calc(100%-1.75rem)] -translate-y-1/2 overflow-hidden rounded-full'
        >
          <span className={cn(BAR, barLookOf(isReached))} />
        </span>
      )}
      <span className={cn(DOT, dotLookOf(isReached))}>
        {isDone && <CheckIcon />}
        {!isDone && place + 1}
      </span>
      <span className={labelLookOf(isReached)}>{STAGE_LABELS[step]}</span>
    </li>
  );
}

export function StepTrack({ stage }: { stage: Stage }) {
  const reached = STEPS.indexOf(stage);

  return (
    <ol aria-label='Fulfilment steps' className='grid grid-cols-4'>
      {STEPS.map((step, place) => (
        <Step key={step} step={step} place={place} reached={reached} />
      ))}
    </ol>
  );
}

type OrderStepProps = ShopProps & {
  order: Order;
};

function PackStep({ order, shop, setShop }: OrderStepProps) {
  return (
    <>
      <p className='text-[13px] font-medium'>Pick and pack</p>
      <p aria-live='polite' className='text-muted-foreground text-xs'>
        {packHintOf(shop, order)}
      </p>
      <div className='mt-3 flex flex-wrap gap-2'>
        <Button
          disabled={!canPack(shop, order)}
          onClick={() => setShop(withPacked)}
        >
          Mark as packed
        </Button>
        <Button variant='ghost' onClick={() => setShop(withCancelled)}>
          Cancel order
        </Button>
      </div>
    </>
  );
}

function ShipStep({ shop, setShop }: ShopProps) {
  const { trackingDraft, trackingError } = shop;

  function change(text: string) {
    setShop((current) => withTrackingDraft(current, text));
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setShop(withShipped);
  }

  return (
    <form noValidate onSubmit={submit} className='flex flex-col gap-3'>
      <Field invalid={trackingError !== null} className='gap-0'>
        <FieldLabel className='mb-1.5'>Tracking number</FieldLabel>
        <Input
          value={trackingDraft}
          placeholder='FMP48215500'
          autoComplete='off'
          onValueChange={change}
        />
        <ErrorPresence error={trackingError} />
      </Field>
      <div className='flex flex-wrap gap-2'>
        <Button type='submit'>Mark as shipped</Button>
        <Button
          type='button'
          variant='ghost'
          onClick={() => setShop(withCancelled)}
        >
          Cancel and restock
        </Button>
      </div>
    </form>
  );
}

type SettledStepProps = {
  title: string;
  line: string;
  // NOTE: The button that moves the order on, when one is left.
  children?: React.ReactNode;
};

function SettledStep({ title, line, children }: SettledStepProps) {
  return (
    <>
      <p className='text-[13px] font-medium'>{title}</p>
      <p className='text-muted-foreground text-xs text-pretty'>{line}</p>
      {children}
    </>
  );
}

function CurrentStep({ order, shop, setShop }: OrderStepProps) {
  switch (order.stage) {
    case 'new':
      return <PackStep order={order} shop={shop} setShop={setShop} />;
    case 'packed':
      return <ShipStep shop={shop} setShop={setShop} />;
    case 'shipped':
      return (
        <SettledStep
          title='On the way'
          line={`Fenmark Post, ${order.tracking}`}
        >
          <Button
            variant='outline'
            onClick={() => setShop(withDelivered)}
            className='mt-3'
          >
            Mark as delivered
          </Button>
        </SettledStep>
      );
    case 'delivered':
      return (
        <SettledStep
          title='Delivered'
          line={`Nothing left to do. The parcel was ${order.tracking}.`}
        />
      );
    case 'cancelled':
      return (
        <SettledStep
          title='Cancelled'
          line='Its items are free for other orders.'
        >
          <Button
            variant='outline'
            onClick={() => setShop(withReopened)}
            className='mt-3'
          >
            Reopen order
          </Button>
        </SettledStep>
      );
  }
}

export function FulfilmentCard({ order, shop, setShop }: OrderStepProps) {
  return (
    <div tabIndex={-1} data-fulfilment='true' className={CARD}>
      <AnimatedSize contentClassName='flex flex-col gap-0.5'>
        <CurrentStep order={order} shop={shop} setShop={setShop} />
      </AnimatedSize>
    </div>
  );
}
