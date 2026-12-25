'use client';

import { UndoIcon, XIcon } from '@/registry/ndeko/lib/icons';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import {
  Timeline,
  TimelineContent,
  TimelineDate,
  TimelineHeader,
  TimelineIndicator,
  TimelineItem,
  TimelineSeparator,
  TimelineTitle,
} from '@/registry/ndeko/ui/timeline';

import { DisputeCard } from './dispute-card';
import {
  awaitedOf,
  canRefund,
  leftOf,
  statusOf,
  withRefundAsked,
  type DeskProps,
  type Payment,
} from './model';
import { moneyOf } from './money';

function netOf(payment: Payment) {
  const net = leftOf(payment) - payment.fee;
  return Math.max(0, net);
}

type FactProps = {
  label: string;
  value: string;
};

function Fact({ label, value }: FactProps) {
  return (
    <div className='flex justify-between gap-4 text-[13px]'>
      <dt className='text-muted-foreground'>{label}</dt>
      <dd className='truncate tabular-nums'>{value}</dd>
    </div>
  );
}

type HistoryProps = {
  payment: Payment;
};

function History({ payment }: HistoryProps) {
  const { events } = payment;
  const awaited = awaitedOf(payment);

  return (
    <Timeline value={events.length}>
      {events.map((event, index) => (
        <TimelineItem
          key={index}
          step={index + 1}
          className='group-data-[orientation=vertical]/timeline:not-last:pb-5'
        >
          <TimelineHeader>
            <TimelineSeparator />
            <TimelineTitle>{event.title}</TimelineTitle>
            <TimelineIndicator />
          </TimelineHeader>
          <TimelineContent>{event.note}</TimelineContent>
          <TimelineDate className='mb-0'>{event.time}</TimelineDate>
        </TimelineItem>
      ))}
      {awaited && (
        <TimelineItem step={events.length + 1}>
          <TimelineHeader>
            <TimelineTitle className='text-muted-foreground'>
              {awaited}
            </TimelineTitle>
            <TimelineIndicator />
          </TimelineHeader>
        </TimelineItem>
      )}
    </Timeline>
  );
}

type DetailProps = DeskProps & {
  payment: Payment;
  onClose: () => void;
};

export function Detail({ payment, desk, setDesk, onClose }: DetailProps) {
  const { dispute } = payment;
  const status = statusOf(payment);
  const hasMovedMoney = payment.state === 'paid';
  const hasRefund = payment.refunded > 0;

  return (
    <div className='flex h-full flex-col gap-5 overflow-y-auto p-4'>
      <div className='flex items-start gap-2'>
        <div className='min-w-0 flex-1'>
          <div className='flex items-center gap-2'>
            <h2 className='text-lg font-semibold tabular-nums'>
              {moneyOf(payment.cents)}
            </h2>
            <Badge variant={status.variant}>{status.text}</Badge>
          </div>
          <p className='text-muted-foreground truncate text-[13px]'>
            {payment.who}, {payment.what}
          </p>
        </div>
        <Button
          variant='ghost'
          size='icon-sm'
          aria-label='Close the payment'
          onClick={onClose}
        >
          <XIcon />
        </Button>
      </div>
      {dispute && (
        <DisputeCard dispute={dispute} desk={desk} setDesk={setDesk} />
      )}
      <dl className='flex flex-col gap-2'>
        <Fact label='Number' value={String(payment.id)} />
        <Fact label='Paid with' value={payment.method} />
        {hasRefund && (
          <Fact label='Refunded' value={moneyOf(payment.refunded)} />
        )}
        {hasMovedMoney && (
          <>
            <Fact label='Fee' value={moneyOf(payment.fee)} />
            <Fact label='You keep' value={moneyOf(netOf(payment))} />
          </>
        )}
      </dl>
      {canRefund(payment) && (
        <Button
          variant='outline'
          className='text-destructive-ink self-start'
          aria-keyshortcuts='R'
          onClick={() => setDesk(withRefundAsked)}
        >
          <UndoIcon />
          Refund
        </Button>
      )}
      <section aria-label='History' className='flex flex-col gap-4'>
        <h3 className='text-sm font-medium'>History</h3>
        <History payment={payment} />
      </section>
    </div>
  );
}
