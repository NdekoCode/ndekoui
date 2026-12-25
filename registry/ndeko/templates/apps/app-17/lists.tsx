'use client';

import { BankIcon, SearchIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Badge } from '@/registry/ndeko/ui/badge';
import { EmptyState } from '@/registry/ndeko/ui/empty-state';
import { Input } from '@/registry/ndeko/ui/input';

import { ChoiceMenu } from './choice-menu';
import {
  FILTERS,
  shownPaymentsOf,
  statusOf,
  type DeskProps,
  type Filter,
  type Payment,
  type Payout,
  type StatusBadge,
  type Tab,
} from './model';
import { moneyOf } from './money';

const ROW =
  'focus-visible:ring-ring/25 grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-0.5 rounded-lg px-3 py-2.5 text-left outline-none transition-colors duration-150 focus-visible:ring-[3px] focus-visible:ring-inset @2xl/list:grid-cols-[minmax(0,1fr)_8rem_7rem_6rem]';

function rowLookOf(isSelected: boolean) {
  if (isSelected) {
    return 'bg-foreground/[0.07]';
  }
  return 'hover:bg-foreground/[0.03]';
}

function payoutStatusOf(payout: Payout): StatusBadge {
  if (payout.hasArrived) {
    return { text: 'Arrived', variant: 'success' };
  }
  return { text: 'On its way', variant: 'info' };
}

function secondLineOf(payment: Payment, tab: Tab) {
  if (tab === 'Disputes' && payment.dispute) {
    return payment.dispute.reason;
  }
  return payment.what;
}

type PaymentRowProps = {
  payment: Payment;
  secondLine: string;
  isSelected: boolean;
  onPick: () => void;
};

function PaymentRow({
  payment,
  secondLine,
  isSelected,
  onPick,
}: PaymentRowProps) {
  const status = statusOf(payment);

  return (
    <li>
      <button
        type='button'
        data-payment={payment.id}
        aria-pressed={isSelected}
        onClick={onPick}
        className={cn(ROW, rowLookOf(isSelected))}
      >
        <span className='row-span-2 min-w-0 @2xl/list:row-span-1'>
          <span className='block truncate text-[13px] font-medium'>
            {payment.who}
          </span>
          <span className='text-muted-foreground block truncate text-xs'>
            {secondLine}
          </span>
        </span>
        <span className='text-muted-foreground hidden truncate text-xs @2xl/list:block'>
          {payment.time}
        </span>
        <span className='order-last col-start-2 justify-self-end @2xl/list:order-none @2xl/list:col-start-auto @2xl/list:justify-self-start'>
          <Badge variant={status.variant}>{status.text}</Badge>
        </span>
        <span className='text-right text-[13px] font-medium tabular-nums'>
          {moneyOf(payment.cents)}
        </span>
      </button>
    </li>
  );
}

type PayoutRowProps = {
  payout: Payout;
};

function PayoutRow({ payout }: PayoutRowProps) {
  const status = payoutStatusOf(payout);

  return (
    <li className='flex items-center gap-3 px-3 py-2.5 transition-[opacity,translate] duration-200 motion-reduce:transition-none starting:-translate-y-1 starting:opacity-0'>
      <BankIcon className='text-muted-foreground size-4 shrink-0' />
      <div className='min-w-0 flex-1'>
        <p className='truncate text-[13px] font-medium'>{payout.day}</p>
        <p className='text-muted-foreground text-xs tabular-nums'>
          Payout {payout.id}, account ending 0618
        </p>
      </div>
      <Badge variant={status.variant}>{status.text}</Badge>
      <span className='shrink-0 text-right text-[13px] font-medium tabular-nums @lg:w-24'>
        {moneyOf(payout.cents)}
      </span>
    </li>
  );
}

type PayoutListProps = {
  payouts: readonly Payout[];
};

export function PayoutList({ payouts }: PayoutListProps) {
  return (
    <ul aria-label='Payouts' className='min-h-0 flex-1 overflow-y-auto'>
      {payouts.map((payout) => (
        <PayoutRow key={payout.id} payout={payout} />
      ))}
    </ul>
  );
}

function keepKeys(event: React.KeyboardEvent) {
  event.stopPropagation();
}

export function PaymentList({ desk, setDesk }: DeskProps) {
  const { tab, query, filter, selected } = desk;
  const payments = shownPaymentsOf(desk);
  const isEmpty = payments.length === 0;
  const hasFilter = tab === 'Payments';

  function changeQuery(next: string) {
    setDesk((current) => ({ ...current, query: next }));
  }

  function changeFilter(next: Filter) {
    setDesk((current) => ({ ...current, filter: next }));
  }

  function pick(id: number) {
    setDesk((current) => ({ ...current, selected: id, hasPicked: true }));
  }

  return (
    <div className='@container/list flex min-h-0 flex-1 flex-col gap-2'>
      <div className='flex gap-2'>
        <div
          className='relative min-w-0 flex-1 @2xl/list:max-w-72'
          onKeyDown={keepKeys}
        >
          <SearchIcon className='text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2' />
          <Input
            type='search'
            aria-label='Search by name, item or number'
            placeholder='Name, item or number'
            value={query}
            onValueChange={changeQuery}
            className='pl-8'
          />
        </div>
        {hasFilter && (
          <ChoiceMenu
            label='Status'
            value={filter}
            choices={FILTERS}
            onChange={changeFilter}
            className='w-28'
          />
        )}
      </div>
      {isEmpty && (
        <EmptyState
          title='Nothing matches'
          description='Try another name or show every status.'
        />
      )}
      <ul aria-label={tab} className='min-h-0 flex-1 overflow-y-auto'>
        {payments.map((payment) => (
          <PaymentRow
            key={payment.id}
            payment={payment}
            secondLine={secondLineOf(payment, tab)}
            isSelected={payment.id === selected}
            onPick={() => pick(payment.id)}
          />
        ))}
      </ul>
    </div>
  );
}
