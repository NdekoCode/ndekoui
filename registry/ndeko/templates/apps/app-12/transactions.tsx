'use client';

import { Trash2Icon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { Input } from '@/registry/ndeko/ui/input';

import { ChoiceMenu, type Choice } from './choice-menu';
import { ACCOUNTS } from './data';
import { signedMoneyOf } from './format';
import {
  CATEGORIES,
  clearFilters,
  dayGroupsOf,
  moveToCategory,
  removeTransaction,
  shownLabelOf,
  type Category,
  type LedgerProps,
  type Transaction,
} from './model';
import { CARD, CategoryTile, PageTitle } from './parts';
import { MonthSwitcher } from './top-bar';

const ALL = 'All categories';

type Filter = typeof ALL | Category;

export const CATEGORY_CHOICES = CATEGORIES.map((category) => ({
  value: category,
  label: category,
}));

const FILTER_CHOICES: Choice<Filter>[] = [
  { value: ALL, label: ALL },
  ...CATEGORY_CHOICES,
];

function amountLookOf(isIncome: boolean) {
  if (isIncome) {
    return 'text-success-foreground w-24 text-end font-medium tabular-nums';
  }
  return 'w-24 text-end font-medium tabular-nums';
}

function categoryOf(filter: Filter) {
  if (filter === ALL) {
    return null;
  }
  return filter;
}

type TransactionItemProps = Pick<LedgerProps, 'setLedger'> & {
  transaction: Transaction;
};

function TransactionItem({ transaction, setLedger }: TransactionItemProps) {
  const { id, payee, category, amount } = transaction;
  const account = ACCOUNTS.find((item) => item.id === transaction.account);

  function move(next: Category) {
    setLedger((current) => moveToCategory(current, transaction, next));
  }

  return (
    <li className='flex flex-wrap items-center gap-x-3 gap-y-2 py-2 text-[13px]'>
      <CategoryTile category={category} />
      <span className='flex min-w-0 flex-1 flex-col'>
        <span className='truncate font-medium'>{payee}</span>
        <span className='text-muted-foreground truncate text-xs'>
          {account?.name}
        </span>
      </span>
      <div className='order-last flex w-full justify-end gap-1 @2xl:order-none @2xl:w-auto'>
        <ChoiceMenu
          label={`Category of ${payee}`}
          value={category}
          choices={CATEGORY_CHOICES}
          onChange={move}
          className='w-40'
        />
        <Button
          variant='ghost'
          size='icon'
          aria-label={`Remove ${payee}`}
          onClick={() => setLedger((current) => removeTransaction(current, id))}
        >
          <Trash2Icon />
        </Button>
      </div>
      <span className={amountLookOf(amount > 0)}>{signedMoneyOf(amount)}</span>
    </li>
  );
}

export function TransactionsPage({ ledger, setLedger }: LedgerProps) {
  const groups = dayGroupsOf(ledger);
  const isEmpty = groups.length === 0;

  function changeQuery(query: string) {
    setLedger((current) => ({ ...current, query }));
  }

  function changeFilter(filter: Filter) {
    const categoryFilter = categoryOf(filter);
    setLedger((current) => ({ ...current, categoryFilter }));
  }

  return (
    <>
      <div className='flex flex-wrap items-end justify-between gap-3'>
        <PageTitle title='Transactions' line={shownLabelOf(ledger)} />
        <MonthSwitcher ledger={ledger} setLedger={setLedger} />
      </div>
      <div className='flex flex-col gap-2 @lg:flex-row'>
        <Input
          type='search'
          aria-label='Search transactions'
          placeholder='Search a shop or a person'
          value={ledger.query}
          onValueChange={changeQuery}
          className='@lg:max-w-72'
        />
        <ChoiceMenu
          label='Category'
          value={ledger.categoryFilter ?? ALL}
          choices={FILTER_CHOICES}
          onChange={changeFilter}
          className='w-full @lg:w-44'
        />
      </div>
      {isEmpty && (
        <div
          className={cn(
            CARD,
            'flex flex-col items-center gap-1 px-6 py-14 text-center'
          )}
        >
          <p className='text-sm font-medium'>Nothing in this view</p>
          <p className='text-muted-foreground text-xs'>
            No transaction of this month matches the filters.
          </p>
          <Button
            variant='outline'
            className='mt-3'
            onClick={() => setLedger(clearFilters)}
          >
            Clear filters
          </Button>
        </div>
      )}
      {!isEmpty && (
        <div className='flex flex-col gap-3'>
          {groups.map((group) => (
            <section
              key={group.day}
              aria-label={group.label}
              className={cn(CARD, 'px-4 py-2.5')}
            >
              <div className='text-muted-foreground flex justify-between text-xs tabular-nums'>
                <h2>{group.label}</h2>
                <span>{group.total}</span>
              </div>
              <ul>
                {group.transactions.map((transaction) => (
                  <TransactionItem
                    key={transaction.id}
                    transaction={transaction}
                    setLedger={setLedger}
                  />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
