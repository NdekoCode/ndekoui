'use client';

import { toast } from 'sonner';

import {
  CreditCardIcon,
  DownloadIcon,
  TriangleAlertIcon,
} from '@/registry/ndeko/lib/icons';
import { Badge, type BadgeProps } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';

import { moneyOf, type Invoice, type Standing } from './model';

type StandingBadge = {
  variant: BadgeProps['variant'];
  label: string;
};

const BADGES: Record<Standing, StandingBadge> = {
  paid: { variant: 'success', label: 'Paid' },
  failed: { variant: 'destructive', label: 'Card refused' },
  retrying: { variant: 'secondary', label: 'Trying again' },
};

type FailedNoticeProps = {
  invoice: Invoice;
  onRetry: () => void;
};

export function FailedNotice({ invoice, onRetry }: FailedNoticeProps) {
  const isRetrying = invoice.standing === 'retrying';

  return (
    <div
      role='status'
      className='bg-destructive/10 flex flex-wrap items-center gap-3 rounded-xl px-4 py-3'
    >
      <TriangleAlertIcon className='text-destructive-ink size-4 shrink-0' />
      <div className='min-w-48 flex-1'>
        <p className='text-[13px] font-medium'>
          {`The card refused ${moneyOf(invoice.cents)}`}
        </p>
        <p className='text-muted-foreground text-xs'>
          {`Invoice ${invoice.number}, ${invoice.date}. Your work stays open until 5 January.`}
        </p>
      </div>
      <Button
        variant='outline'
        size='sm'
        disabled={isRetrying}
        onClick={onRetry}
      >
        <CreditCardIcon />
        {isRetrying && 'Trying again'}
        {!isRetrying && 'Try the card again'}
      </Button>
    </div>
  );
}

type InvoiceRowProps = {
  invoice: Invoice;
};

export function InvoiceRow({ invoice }: InvoiceRowProps) {
  const { number, date, cents, standing } = invoice;
  const { variant, label } = BADGES[standing];

  function download() {
    toast.message('The invoice would download here', { description: number });
  }

  return (
    <li className='flex items-center gap-3 py-2.5 transition-opacity duration-200 starting:opacity-0'>
      <div className='min-w-0 flex-1'>
        <p className='text-[13px] font-medium whitespace-nowrap'>{date}</p>
        <p className='text-muted-foreground text-xs tabular-nums'>{number}</p>
      </div>
      <Badge variant={variant}>{label}</Badge>
      <p className='w-16 text-right text-[13px] font-medium tabular-nums @lg:w-20'>
        {moneyOf(cents)}
      </p>
      <Button
        variant='ghost'
        size='icon-sm'
        aria-label={`Download invoice ${number}`}
        onClick={download}
      >
        <DownloadIcon />
      </Button>
    </li>
  );
}
