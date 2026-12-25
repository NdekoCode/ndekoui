'use client';

import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PlusIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import { CompanyMark } from '@/registry/ndeko/ui/company-mark';

import { APP_NAME, OWNER_NAME } from './data';
import {
  goTo,
  hasEarlier,
  hasLater,
  monthOf,
  PAGES,
  startAdding,
  stepMonth,
  type LedgerProps,
} from './model';

const TAB =
  'relative h-9 shrink-0 cursor-pointer rounded-md px-3 text-[13px] font-medium outline-none transition-colors duration-150 focus-visible:ring-[3px] focus-visible:ring-ring/25';

function tabLookOf(isActive: boolean) {
  if (isActive) {
    return 'bg-foreground/[0.07] text-foreground';
  }
  return 'text-muted-foreground hover:text-foreground';
}

function currentOf(isActive: boolean) {
  if (isActive) {
    return 'page';
  }
  return undefined;
}

export function TopBar({ ledger, setLedger }: LedgerProps) {
  return (
    <header className='bg-card hairline-b border-border sticky top-0 z-20'>
      <div className='mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-4 px-4 @3xl:h-14 @3xl:flex-nowrap'>
        <div className='flex h-14 min-w-0 flex-1 items-center gap-2'>
          <CompanyMark seed={APP_NAME} className='size-6 rounded-md' />
          <span className='truncate text-sm font-semibold'>{APP_NAME}</span>
        </div>
        <nav
          aria-label='Pages'
          className='order-last -mx-4 flex w-[calc(100%+2rem)] gap-0.5 overflow-x-auto px-4 pb-2 @3xl:order-none @3xl:mx-0 @3xl:w-auto @3xl:p-0'
        >
          {PAGES.map((page) => {
            const isActive = page === ledger.page;
            return (
              <button
                key={page}
                type='button'
                aria-current={currentOf(isActive)}
                onClick={() => setLedger((current) => goTo(current, page))}
                className={cn(TAB, tabLookOf(isActive))}
              >
                {page}
              </button>
            );
          })}
        </nav>
        <div className='flex flex-1 items-center justify-end gap-3'>
          <Button
            aria-label='Add a transaction'
            onClick={() => setLedger(startAdding)}
          >
            <PlusIcon />
            <span className='hidden @lg:inline'>Add</span>
          </Button>
          <Avatar seed={OWNER_NAME} className='size-8' />
        </div>
      </div>
    </header>
  );
}

export function MonthSwitcher({ ledger, setLedger }: LedgerProps) {
  return (
    <div role='group' aria-label='Month' className='flex items-center gap-1'>
      <Button
        variant='ghost'
        size='icon-sm'
        aria-label='Earlier month'
        disabled={!hasEarlier(ledger)}
        onClick={() => setLedger((current) => stepMonth(current, -1))}
      >
        <ChevronLeftIcon />
      </Button>
      <span
        aria-live='polite'
        className='min-w-32 text-center text-[13px] font-medium tabular-nums'
      >
        {monthOf(ledger).name}
      </span>
      <Button
        variant='ghost'
        size='icon-sm'
        aria-label='Later month'
        disabled={!hasLater(ledger)}
        onClick={() => setLedger((current) => stepMonth(current, 1))}
      >
        <ChevronRightIcon />
      </Button>
    </div>
  );
}
