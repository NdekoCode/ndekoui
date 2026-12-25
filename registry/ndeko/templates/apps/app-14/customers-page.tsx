'use client';

import { ChevronRightIcon } from '@/registry/ndeko/lib/icons';
import { Avatar } from '@/registry/ndeko/ui/avatar';

import {
  customerRowsOf,
  withOrdersOf,
  type CustomerRow,
  type ShopProps,
} from './model';
import { EmptyList, SearchField } from './parts';

const ROW =
  'hover:bg-foreground/[0.03] focus-visible:ring-ring/25 grid w-full cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-3 rounded-lg px-3 py-2.5 text-start text-[13px] outline-none transition-colors duration-150 focus-visible:ring-[3px] @3xl:grid-cols-[auto_minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_5rem_6rem_auto]';

type CustomerButtonProps = {
  row: CustomerRow;
  onOpen: () => void;
};

function CustomerButton({ row, onOpen }: CustomerButtonProps) {
  const { customer } = row;

  return (
    <button type='button' onClick={onOpen} className={ROW}>
      <Avatar seed={customer.name} className='size-8' />
      <span className='flex min-w-0 flex-col'>
        <span className='truncate font-medium'>{customer.name}</span>
        <span className='text-muted-foreground truncate text-xs'>
          {customer.email}
        </span>
      </span>
      <span className='text-muted-foreground hidden truncate @3xl:block'>
        {customer.town}
      </span>
      <span className='text-muted-foreground hidden truncate tabular-nums @3xl:block'>
        {row.last}
      </span>
      <span className='text-muted-foreground hidden tabular-nums @3xl:block'>
        {row.orders}
      </span>
      <span className='text-end font-medium tabular-nums'>{row.spent}</span>
      <ChevronRightIcon className='text-muted-foreground size-4' />
    </button>
  );
}

export function CustomersPage({ shop, setShop }: ShopProps) {
  const rows = customerRowsOf(shop);
  const isEmpty = rows.length === 0;

  function changeQuery(customerQuery: string) {
    setShop((current) => ({ ...current, customerQuery }));
  }

  function showOrdersOf(name: string) {
    setShop((current) => withOrdersOf(current, name));
  }

  return (
    <div className='flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 @2xl:p-5'>
      <div className='flex flex-col gap-2 @2xl:flex-row @2xl:items-center @2xl:justify-between'>
        <SearchField
          label='Search name or town'
          value={shop.customerQuery}
          onChange={changeQuery}
        />
        <p className='text-muted-foreground text-xs'>
          Pick a customer to see their orders
        </p>
      </div>
      <div className='bg-card hairline-ring ring-border rounded-xl p-1 shadow-[0_1px_2px_rgb(0_0_0/0.04)]'>
        {isEmpty && (
          <EmptyList
            title='Nobody by that name'
            line='Check the spelling, or search for a town.'
            action='Show all customers'
            onAction={() => changeQuery('')}
          />
        )}
        {!isEmpty && (
          <div className='flex flex-col gap-px'>
            {rows.map((row) => (
              <CustomerButton
                key={row.customer.id}
                row={row}
                onOpen={() => showOrdersOf(row.customer.name)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
