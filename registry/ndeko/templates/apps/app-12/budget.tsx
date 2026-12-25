'use client';

import { MinusIcon, PlusIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';

import { moneyOf } from './format';
import {
  budgetRowsOf,
  changeLimit,
  plannedOf,
  unplannedOf,
  type BudgetRow,
  type LedgerProps,
} from './model';
import { CARD, CategoryTile, Meter, PageTitle } from './parts';
import { MonthSwitcher } from './top-bar';

function planTitleOf(unplanned: number) {
  const amount = moneyOf(Math.abs(unplanned));
  if (unplanned < 0) {
    return `${amount} planned beyond income`;
  }
  return `${amount} of income without a plan`;
}

function leftLookOf(isOver: boolean) {
  if (isOver) {
    return 'text-destructive-ink text-xs tabular-nums';
  }
  return 'text-muted-foreground text-xs tabular-nums';
}

type BudgetItemProps = {
  row: BudgetRow;
  onStep: (step: number) => void;
};

function BudgetItem({ row, onStep }: BudgetItemProps) {
  return (
    <li className='grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 py-3 text-[13px]'>
      <CategoryTile category={row.category} />
      <div className='flex min-w-0 flex-col'>
        <span className='truncate font-medium'>{row.category}</span>
        <span className={leftLookOf(row.isOver)}>
          {row.spent} spent, {row.left}
        </span>
      </div>
      <div
        role='group'
        aria-label={`Limit for ${row.category}`}
        className='flex items-center gap-1'
      >
        <Button
          variant='ghost'
          size='icon-sm'
          aria-label='Lower the limit by 25 dollars'
          onClick={() => onStep(-1)}
        >
          <MinusIcon />
        </Button>
        <span className='w-20 text-center font-medium tabular-nums'>
          {row.limit}
        </span>
        <Button
          variant='ghost'
          size='icon-sm'
          aria-label='Raise the limit by 25 dollars'
          onClick={() => onStep(1)}
        >
          <PlusIcon />
        </Button>
      </div>
      <div className='col-span-3'>
        <Meter share={row.share} isOver={row.isOver} />
      </div>
    </li>
  );
}

export function BudgetPage({ ledger, setLedger }: LedgerProps) {
  const planned = moneyOf(plannedOf(ledger));

  return (
    <>
      <div className='flex flex-wrap items-end justify-between gap-3'>
        <PageTitle
          title={planTitleOf(unplannedOf(ledger))}
          line={`${planned} planned across seven categories`}
        />
        <MonthSwitcher ledger={ledger} setLedger={setLedger} />
      </div>
      <section aria-label='Limits' className={cn(CARD, 'px-4 py-1')}>
        <ul>
          {budgetRowsOf(ledger).map((row) => (
            <BudgetItem
              key={row.category}
              row={row}
              onStep={(step) =>
                setLedger((current) => changeLimit(current, row.category, step))
              }
            />
          ))}
        </ul>
      </section>
    </>
  );
}
