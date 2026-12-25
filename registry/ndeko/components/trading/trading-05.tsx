'use client';

import { useEffect, useState, type ReactNode } from 'react';

import { TimerIcon, TriangleAlertIcon } from '@/registry/ndeko/lib/icons';
import { StepSwap } from '@/registry/ndeko/ui/auth-card';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { CompanyMark } from '@/registry/ndeko/ui/company-mark';
import { DrawnCheck } from '@/registry/ndeko/ui/drawn-check';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import { figureOf, moneyOf } from '@/registry/ndeko/ui/sparkline';
import { Spinner } from '@/registry/ndeko/ui/spinner';

import { HoldButton } from './_parts/hold-button';
import { centsOf, listingOf } from './_parts/market';
import { FigureRow, SIMULATED } from './_parts/panel';
import {
  feeOf,
  KIND_WORDS,
  orderWordsOf,
  totalOf,
  type Order,
} from './_parts/ticket';

const LISTING = listingOf('LMRA');

const QUOTE_SECONDS = 20;

const SECOND_MS = 1000;

const SEND_MS = 900;

const REQUOTE_STEP = 0.18;

const SHELL =
  'bg-foreground/[0.035] hairline-ring ring-border w-full min-w-0 max-w-sm rounded-2xl p-1';

const CARD =
  'bg-card hairline-ring ring-border rounded-xl p-5 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const CLOCK_TRACK =
  'bg-foreground/[0.06] relative block h-1 w-full overflow-hidden rounded-full';

const CLOCK_FILL =
  'bg-foreground/30 absolute inset-0 origin-left rounded-full transition-transform duration-1000 ease-linear motion-reduce:transition-none';

const FIRST_ORDER: Order = {
  symbol: LISTING.symbol,
  side: 'buy',
  kind: 'limit',
  quantity: 15,
  price: LISTING.price,
};

type Stage = 'review' | 'expired' | 'sending' | 'placed';

const SPOKEN: Record<Stage, string> = {
  review: '',
  expired: 'The quote expired. Refresh it to go on.',
  sending: 'Sending the order',
  placed: 'Order placed',
};

function secondsWordsOf(seconds: number) {
  if (seconds === 1) {
    return '1 second';
  }
  return `${seconds} seconds`;
}

function clockStyleOf(seconds: number) {
  const share = seconds / QUOTE_SECONDS;
  return { transform: `scaleX(${share.toFixed(3)})` };
}

function sentFrom(stage: Stage): Stage {
  if (stage === 'review') {
    return 'sending';
  }
  return stage;
}

function OrderFacts({ order }: { order: Order }) {
  return (
    <dl className='flex flex-col'>
      <FigureRow label='Order type'>{KIND_WORDS[order.kind]}</FigureRow>
      <FigureRow label='Shares'>{order.quantity}</FigureRow>
      <FigureRow label='Price'>{figureOf(order.price, 2)}</FigureRow>
      <FigureRow label='Fee'>{moneyOf(feeOf(order))}</FigureRow>
      <FigureRow label='Total' className='text-sm font-semibold'>
        {moneyOf(totalOf(order))}
      </FigureRow>
    </dl>
  );
}

export default function Trading05() {
  const [order, setOrder] = useState(FIRST_ORDER);
  const [stage, setStage] = useState<Stage>('review');
  const [seconds, setSeconds] = useState(QUOTE_SECONDS);

  useEffect(() => {
    if (stage !== 'review') {
      return;
    }
    const tick = () => {
      if (seconds <= 1) {
        setStage('expired');
        return;
      }
      setSeconds(seconds - 1);
    };
    const timer = setTimeout(tick, SECOND_MS);
    return () => clearTimeout(timer);
  }, [stage, seconds]);

  useEffect(() => {
    if (stage !== 'sending') {
      return;
    }
    const timer = setTimeout(() => setStage('placed'), SEND_MS);
    return () => clearTimeout(timer);
  }, [stage]);

  const review = (next: Order) => {
    setOrder(next);
    setSeconds(QUOTE_SECONDS);
    setStage('review');
  };

  const refresh = () => {
    review({ ...order, price: centsOf(order.price + REQUOTE_STEP) });
  };

  const contents: Record<Stage, ReactNode> = {
    review: (
      <>
        <OrderFacts order={order} />
        <div className='flex flex-col gap-1.5'>
          <p className='text-muted-foreground flex items-center gap-1.5 text-xs tabular-nums'>
            <TimerIcon className='size-3.5' />
            {`Price held for ${secondsWordsOf(seconds)}`}
          </p>
          <span aria-hidden='true' className={CLOCK_TRACK}>
            <span className={CLOCK_FILL} style={clockStyleOf(seconds)} />
          </span>
        </div>
        <HoldButton
          label='Hold to place the order'
          onComplete={() => setStage(sentFrom)}
        />
      </>
    ),
    expired: (
      <>
        <OrderFacts order={order} />
        <p className='bg-warning/10 text-warning-foreground flex items-center gap-2 rounded-md px-3 py-2 text-[13px]'>
          <TriangleAlertIcon className='size-4 shrink-0' />
          This price has expired. Nothing was sent.
        </p>
        <Button size='lg' className='w-full' onClick={refresh}>
          Get a new price
        </Button>
      </>
    ),
    sending: (
      <div className='flex h-52 flex-col items-center justify-center gap-3'>
        <Spinner className='size-5' label='Sending the order' />
        <p className='text-muted-foreground text-[13px]'>
          Sending to the simulated market
        </p>
      </div>
    ),
    placed: (
      <>
        <div className='flex h-52 flex-col items-center justify-center gap-3 text-center'>
          <DrawnCheck tone='success' label='Done' />
          <p className='text-sm font-medium'>{orderWordsOf(order)}</p>
          <p className='text-muted-foreground text-[13px] text-balance tabular-nums'>
            {`Resting at ${figureOf(order.price, 2)}. ${moneyOf(totalOf(order))} is set aside until it fills.`}
          </p>
        </div>
        <Button
          variant='outline'
          size='lg'
          className='w-full'
          onClick={() => review(FIRST_ORDER)}
        >
          Review it again
        </Button>
      </>
    ),
  };

  return (
    <section aria-label='Confirm the order' className={SHELL}>
      <div className={CARD}>
        <div className='mb-4 flex items-center gap-3'>
          <CompanyMark seed={LISTING.name} size='lg' />
          <div className='min-w-0 flex-1'>
            <h3 className='text-sm font-medium tabular-nums'>
              {orderWordsOf(order)}
            </h3>
            <p className='text-muted-foreground truncate text-xs'>
              {LISTING.name}
            </p>
          </div>
          <Badge variant='secondary'>{SIMULATED}</Badge>
        </div>
        <StepSwap stepKey={stage}>
          <div className='flex flex-col gap-4'>{contents[stage]}</div>
        </StepSwap>
      </div>
      <p className='text-muted-foreground px-5 py-3 text-center text-xs text-pretty'>
        Letting go before the bar is full keeps the order unsent.
      </p>
      <LiveRegion message={SPOKEN[stage]} />
    </section>
  );
}
