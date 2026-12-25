'use client';

import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';

import { DayChart } from './day-chart';
import { moneyOf } from './format';
import {
  accountRowsOf,
  budgetRowsOf,
  goTo,
  incomeOf,
  leftToSpendOf,
  monthOf,
  netWorthOf,
  showCategory,
  spentOf,
  upcomingOf,
  upcomingTotalOf,
  type LedgerProps,
} from './model';
import { CARD, CategoryTile, Meter, PageTitle } from './parts';
import { MonthSwitcher } from './top-bar';

type FlowFigureProps = {
  label: string;
  cents: number;
};

function FlowFigure({ label, cents }: FlowFigureProps) {
  return (
    <div className='flex min-w-0 flex-col gap-0.5'>
      <dt className='text-muted-foreground text-xs'>{label}</dt>
      <dd className='text-sm font-medium tabular-nums'>{moneyOf(cents)}</dd>
    </div>
  );
}

function AccountsCard({ ledger }: Pick<LedgerProps, 'ledger'>) {
  return (
    <section
      aria-label='Accounts'
      className={cn(CARD, 'flex flex-col gap-4 p-4')}
    >
      <div className='flex flex-col gap-0.5'>
        <h2 className='text-muted-foreground text-xs'>
          All accounts, end of month
        </h2>
        <p className='text-2xl font-semibold tabular-nums'>
          {moneyOf(netWorthOf(ledger))}
        </p>
      </div>
      <ul className='flex flex-col gap-3'>
        {accountRowsOf(ledger).map((row) => (
          <li key={row.id} className='flex items-center justify-between gap-3'>
            <span className='flex min-w-0 flex-col'>
              <span className='truncate text-[13px] font-medium'>
                {row.name}
              </span>
              <span className='text-muted-foreground truncate text-xs'>
                {row.note}
              </span>
            </span>
            <span className='text-[13px] font-medium tabular-nums'>
              {moneyOf(row.amount)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function UpcomingCard({ ledger, setLedger }: LedgerProps) {
  const upcoming = upcomingOf(ledger);
  const isEmpty = upcoming.length === 0;
  const { short } = monthOf(ledger);

  return (
    <section
      aria-label='Still to come'
      className={cn(CARD, 'flex flex-col gap-3 p-4')}
    >
      <h2 className='text-sm font-medium'>Still to come</h2>
      {isEmpty && (
        <p className='text-muted-foreground text-[13px]'>
          No charge left this month.
        </p>
      )}
      {!isEmpty && (
        <ul className='flex flex-col gap-2.5'>
          {upcoming.map((item) => (
            <li key={item.id} className='flex items-center gap-3 text-[13px]'>
              <span className='text-muted-foreground w-12 text-xs tabular-nums'>
                {short} {item.day}
              </span>
              <span className='min-w-0 flex-1 truncate'>{item.name}</span>
              <span className='tabular-nums'>{moneyOf(item.amount)}</span>
            </li>
          ))}
        </ul>
      )}
      <Button
        variant='outline'
        className='self-start'
        onClick={() => setLedger((current) => goTo(current, 'Subscriptions'))}
      >
        See subscriptions
      </Button>
    </section>
  );
}

function CategoriesCard({ ledger, setLedger }: LedgerProps) {
  return (
    <section aria-label='Where it went' className={cn(CARD, 'p-4')}>
      <h2 className='mb-2 text-sm font-medium'>Where it went</h2>
      <ul className='-mx-2 flex flex-col'>
        {budgetRowsOf(ledger).map((row) => (
          <li key={row.category}>
            <button
              type='button'
              onClick={() =>
                setLedger((current) => showCategory(current, row.category))
              }
              className='hover:bg-foreground/[0.03] focus-visible:ring-ring/25 grid w-full cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 rounded-lg px-2 py-2 text-start text-[13px] transition-colors duration-150 outline-none focus-visible:ring-[3px]'
            >
              <CategoryTile category={row.category} />
              <span className='flex min-w-0 flex-col gap-1.5'>
                <span className='truncate font-medium'>{row.category}</span>
                <Meter share={row.share} isOver={row.isOver} />
              </span>
              <span className='flex w-24 flex-col text-end tabular-nums'>
                <span className='font-medium'>{row.spent}</span>
                <span className='text-muted-foreground text-xs'>
                  {row.left}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function OverviewPage({ ledger, setLedger }: LedgerProps) {
  const left = moneyOf(leftToSpendOf(ledger));

  return (
    <>
      <div className='flex flex-wrap items-end justify-between gap-3'>
        <PageTitle
          title={`${left} left this month`}
          line='Income, minus what was spent and what is still to come'
        />
        <MonthSwitcher ledger={ledger} setLedger={setLedger} />
      </div>
      <div className='grid gap-4 @4xl:grid-cols-[minmax(0,1fr)_20rem]'>
        <div className='flex min-w-0 flex-col gap-4'>
          <section
            aria-label='Spending'
            className={cn(CARD, 'flex flex-col gap-5 p-4')}
          >
            <dl className='grid grid-cols-3 gap-3'>
              <FlowFigure label='Came in' cents={incomeOf(ledger)} />
              <FlowFigure label='Went out' cents={spentOf(ledger)} />
              <FlowFigure
                label='Still to come'
                cents={upcomingTotalOf(ledger)}
              />
            </dl>
            <DayChart ledger={ledger} setLedger={setLedger} />
          </section>
          <CategoriesCard ledger={ledger} setLedger={setLedger} />
        </div>
        <div className='flex min-w-0 flex-col gap-4'>
          <AccountsCard ledger={ledger} />
          <UpcomingCard ledger={ledger} setLedger={setLedger} />
        </div>
      </div>
    </>
  );
}
