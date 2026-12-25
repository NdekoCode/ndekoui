'use client';

import { useId, useState } from 'react';

import { CheckIcon, MinusIcon, PlusIcon } from '@/registry/ndeko/lib/icons';
import { meshOf } from '@/registry/ndeko/lib/mesh';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { Fold } from '@/registry/ndeko/ui/chat-motion';
import { InlineSheet } from '@/registry/ndeko/ui/inline-sheet';
import { MorphButton } from '@/registry/ndeko/ui/morph-button';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';

import { moneyOfCents } from './_parts/money';
import {
  Callout,
  INSET,
  Outcome,
  SURFACE,
  morphStateOf,
  useWork,
} from './_parts/panel';

const PAY_MS = 1500;

const TICKET_CENTS = 4_800;

const MOST_SEATS = 6;

const FRAME =
  'relative flex min-h-[34rem] w-full max-w-sm flex-col overflow-hidden rounded-2xl';

const ART = 'mesh-fill block h-40 w-full shrink-0';

const TOUR = 'harbor kayak tour';

type Stage = 'ready' | 'refused' | 'paid';

type MethodId = 'card' | 'bank' | 'credit';

type Method = {
  name: string;
  note: string;
  result: Stage;
};

const METHODS: Record<MethodId, Method> = {
  card: {
    name: 'Visa, ends in 4242',
    note: 'Taken right away',
    result: 'paid',
  },
  bank: {
    name: 'Alderbank, ends in 0871',
    note: 'Taken from your account in 2 days',
    result: 'paid',
  },
  credit: {
    name: 'Harbor credit, $20.00 left',
    note: 'Your credit does not cover this order',
    result: 'refused',
  },
};

const METHOD_SEGMENTS: readonly Segment<MethodId>[] = [
  { value: 'card', label: 'Card' },
  { value: 'bank', label: 'Bank' },
  { value: 'credit', label: 'Credit' },
];

type SeatsProps = {
  seats: number;
  disabled: boolean;
  onChange: (seats: number) => void;
};

function Seats({ seats, disabled, onChange }: SeatsProps) {
  return (
    <div className='flex items-center justify-between gap-3'>
      <span className='text-[13px]'>Seats</span>
      <div className='flex items-center gap-2'>
        <Button
          type='button'
          variant='outline'
          size='icon-sm'
          className='rounded-md'
          aria-label='One seat less'
          disabled={disabled || seats <= 1}
          onClick={() => onChange(seats - 1)}
        >
          <MinusIcon className='size-3.5' />
        </Button>
        <span
          aria-live='polite'
          className='w-5 text-center text-[13px] tabular-nums'
        >
          {seats}
        </span>
        <Button
          type='button'
          variant='outline'
          size='icon-sm'
          className='rounded-md'
          aria-label='One seat more'
          disabled={disabled || seats >= MOST_SEATS}
          onClick={() => onChange(seats + 1)}
        >
          <PlusIcon className='size-3.5' />
        </Button>
      </div>
    </div>
  );
}

export default function Payment05() {
  const titleId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [seats, setSeats] = useState(2);
  const [methodId, setMethodId] = useState<MethodId>('card');
  const [stage, setStage] = useState<Stage>('ready');
  const method = METHODS[methodId];
  const paying = useWork(PAY_MS, () => setStage(method.result));
  const total = moneyOfCents(TICKET_CENTS * seats);
  const seatWords = countOf(seats, 'seat');
  const isPaid = stage === 'paid';

  function open() {
    setIsOpen(true);
  }

  function close() {
    setIsOpen(false);
    paying.stop();
    if (stage === 'refused') {
      setStage('ready');
    }
  }

  function bookAgain() {
    close();
    setStage('ready');
  }

  function changeMethod(next: MethodId) {
    if (paying.isWorking) {
      return;
    }
    setStage('ready');
    setMethodId(next);
  }

  function pay() {
    setStage('ready');
    paying.start();
  }

  return (
    <div className={cn(SURFACE, FRAME)}>
      <span
        aria-hidden='true'
        data-slot='mesh-tile'
        data-seed={TOUR}
        style={meshOf(TOUR)}
        className={ART}
      />
      <div className='flex flex-1 flex-col gap-4 p-5'>
        <div className='flex flex-col gap-1'>
          <h3 className='text-base font-medium text-balance'>
            Kayak tour of the old harbor
          </h3>
          <p className='text-muted-foreground text-[13px] text-pretty'>
            Saturday at 9:00, two hours on calm water with a guide.
          </p>
        </div>
        <Seats seats={seats} disabled={isPaid} onChange={setSeats} />
        <div className='mt-auto flex items-center justify-between gap-3'>
          <span className='text-lg font-semibold tabular-nums'>{total}</span>
          {isPaid && (
            <Button type='button' variant='outline' size='lg' onClick={open}>
              <CheckIcon />
              See the receipt
            </Button>
          )}
          {!isPaid && (
            <Button type='button' size='lg' onClick={open}>
              Book now
            </Button>
          )}
        </div>
      </div>
      <InlineSheet
        side='bottom'
        isOpen={isOpen}
        onClose={close}
        labelledBy={titleId}
        closeLabel='Close the payment'
      >
        <div className='flex flex-col gap-4 p-5'>
          <h4 id={titleId} className='text-sm font-medium'>
            Pay Harbor Tours
          </h4>
          {isPaid && (
            <Outcome
              tone='success'
              title='Your seats are booked'
              text={`${seatWords}, ${total}. The receipt is in your inbox.`}
            >
              <Button type='button' variant='outline' onClick={bookAgain}>
                Book again
              </Button>
            </Outcome>
          )}
          {!isPaid && (
            <>
              <Segments
                value={methodId}
                segments={METHOD_SEGMENTS}
                label='Pay with'
                className='w-full'
                itemClassName='flex-1'
                onValueChange={changeMethod}
              />
              <div className='flex flex-col items-center gap-0.5 py-2'>
                <span className='text-3xl font-semibold tabular-nums'>
                  {total}
                </span>
                <span className='text-muted-foreground text-xs'>
                  {seatWords}
                </span>
              </div>
              <div className={INSET}>
                <p className='truncate text-[13px] font-medium'>
                  {method.name}
                </p>
                <p className='text-muted-foreground text-xs'>{method.note}</p>
              </div>
              <Fold open={stage === 'refused'}>
                <div role='alert'>
                  <Callout tone='danger'>
                    The payment was refused and nothing was taken. Choose
                    another way to pay.
                  </Callout>
                </div>
              </Fold>
              <MorphButton
                type='button'
                state={morphStateOf(paying.isWorking)}
                labels={{ idle: `Pay ${total}`, busy: 'Paying', done: 'Paid' }}
                size='lg'
                className='w-full'
                onClick={pay}
              />
              <p className='text-muted-foreground text-center text-xs text-pretty'>
                Free to cancel until the day before.
              </p>
            </>
          )}
        </div>
      </InlineSheet>
    </div>
  );
}
