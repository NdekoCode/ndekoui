'use client';

import { useEffect, useState } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';

import { FailedNotice, InvoiceRow } from './invoices';
import {
  FIRST_BILLING,
  finishRetry,
  retry,
  settle,
  unpaidInvoiceOf,
} from './model';
import { OrderForm, Summary } from './order';

const CARD =
  'bg-card hairline-ring ring-border rounded-xl p-5 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const PAY_MS = 1100;

export default function Settings12() {
  const [billing, setBilling] = useState(FIRST_BILLING);
  const { isPaying, invoices } = billing;
  const unpaid = unpaidInvoiceOf(billing);
  const isRetrying = unpaid?.standing === 'retrying';

  useEffect(() => {
    if (!isPaying) {
      return;
    }
    const timer = setTimeout(() => setBilling(settle), PAY_MS);
    return () => clearTimeout(timer);
  }, [isPaying]);

  useEffect(() => {
    if (!isRetrying) {
      return;
    }
    const timer = setTimeout(() => setBilling(finishRetry), PAY_MS);
    return () => clearTimeout(timer);
  }, [isRetrying]);

  return (
    <div className='bg-background text-foreground @container min-h-dvh w-full px-4 py-8'>
      <div className='mx-auto flex max-w-4xl flex-col gap-5'>
        <header className='flex flex-wrap items-end justify-between gap-2'>
          <div>
            <h1 className='text-xl font-semibold'>Billing</h1>
            <p className='text-muted-foreground text-[13px]'>
              What Loom House pays, and what a change would cost.
            </p>
          </div>
          <p className='text-muted-foreground text-xs'>Illustrative prices</p>
        </header>
        {unpaid && (
          <FailedNotice invoice={unpaid} onRetry={() => setBilling(retry)} />
        )}
        <section
          aria-label='Plan and seats'
          className={cn(
            CARD,
            'grid items-start gap-6 @3xl:grid-cols-[minmax(0,1fr)_18rem]'
          )}
        >
          <OrderForm billing={billing} setBilling={setBilling} />
          <Summary billing={billing} setBilling={setBilling} />
        </section>
        <section className={CARD}>
          <h2 className='text-sm font-medium'>Invoices</h2>
          <ul className='mt-1 flex flex-col'>
            {invoices.map((invoice) => (
              <InvoiceRow
                key={`${invoice.number}-${invoice.cents}`}
                invoice={invoice}
              />
            ))}
          </ul>
        </section>
      </div>
      <LiveRegion message={billing.spoken} />
    </div>
  );
}
