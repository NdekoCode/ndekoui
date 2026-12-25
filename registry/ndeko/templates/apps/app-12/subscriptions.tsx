'use client';

import { cn } from '@/registry/ndeko/lib/utils';
import { CompanyMark } from '@/registry/ndeko/ui/company-mark';
import { Switch } from '@/registry/ndeko/ui/switch';

import { moneyOf } from './format';
import {
  pausedTotalOf,
  subscriptionTotalOf,
  toggleSubscription,
  type LedgerProps,
  type Subscription,
} from './model';
import { CARD, PageTitle } from './parts';

const ROW =
  'flex min-w-0 flex-1 items-center gap-3 transition-colors duration-200';

function rowLookOf(isActive: boolean) {
  if (isActive) {
    return 'text-foreground';
  }
  return 'text-muted-foreground';
}

function markLookOf(isActive: boolean) {
  if (isActive) {
    return 'size-8 rounded-lg transition-opacity duration-200';
  }
  return 'size-8 rounded-lg opacity-50 transition-opacity duration-200';
}

function scheduleOf(item: Subscription) {
  if (item.isActive) {
    return `Day ${item.day} of the month`;
  }
  return 'Paused';
}

export function SubscriptionsPage({ ledger, setLedger }: LedgerProps) {
  const total = subscriptionTotalOf(ledger);
  const yearly = moneyOf(total * 12);
  const paused = moneyOf(pausedTotalOf(ledger));

  return (
    <>
      <PageTitle
        title={`${moneyOf(total)} a month`}
        line={`${yearly} over a year, ${paused} a month paused`}
      />
      <section aria-label='Subscriptions' className={cn(CARD, 'px-4 py-1')}>
        <ul>
          {ledger.subscriptions.map((item) => (
            <li
              key={item.id}
              className='flex items-center gap-4 py-3 text-[13px]'
            >
              <div className={cn(ROW, rowLookOf(item.isActive))}>
                <CompanyMark
                  seed={item.name}
                  className={markLookOf(item.isActive)}
                />
                <span className='flex min-w-0 flex-1 flex-col'>
                  <span className='truncate font-medium'>{item.name}</span>
                  <span className='text-muted-foreground truncate text-xs'>
                    {item.note}
                  </span>
                </span>
                <span className='flex flex-col text-end tabular-nums'>
                  <span className='font-medium'>{moneyOf(item.amount)}</span>
                  <span className='text-muted-foreground text-xs'>
                    {scheduleOf(item)}
                  </span>
                </span>
              </div>
              <Switch
                checked={item.isActive}
                onCheckedChange={() =>
                  setLedger((current) => toggleSubscription(current, item.id))
                }
                aria-label={`Keep ${item.name}`}
              />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
