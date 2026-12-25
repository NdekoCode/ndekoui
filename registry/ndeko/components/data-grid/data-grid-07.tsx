'use client';

import { useState } from 'react';

import { ListFilterIcon, PlusIcon, XIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button, buttonVariants } from '@/registry/ndeko/ui/button';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';
import { EmptyState } from '@/registry/ndeko/ui/empty-state';

import {
  ColumnHeads,
  GRID_CARD,
  HINT,
  OrderCells,
  ROW,
  TOOLBAR,
} from './_parts/cells';
import {
  COLUMNS,
  COLUMN_LABEL,
  ORDERS,
  OWNERS,
  REGIONS,
  STATUSES,
  STATUS_LABEL,
  amountText,
  textOf,
  totalOf,
  type Order,
} from './_parts/orders';

type Field = 'status' | 'region' | 'owner' | 'amount';

const FIELDS: Field[] = ['status', 'region', 'owner', 'amount'];

const BANDS = ['Under $2,000', '$2,000 to $5,000', 'Over $5,000'];

const CHIP =
  'hairline-ring ring-border bg-card flex h-7 max-w-full items-stretch overflow-hidden rounded-full text-xs shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition-[opacity,scale] duration-200 ease-(--ease-out-strong) starting:scale-95 starting:opacity-0';

const CHIP_PART =
  'hover:bg-foreground/5 focus-visible:bg-foreground/10 flex min-w-0 cursor-pointer items-center px-2 outline-none transition-colors duration-150';

const OPTIONS: Record<Field, string[]> = {
  status: STATUSES.map((status) => STATUS_LABEL[status]),
  region: REGIONS,
  owner: OWNERS,
  amount: BANDS,
};

type Filter = {
  field: Field;
  isExcluding: boolean;
  values: string[];
};

const FIRST_FILTERS: Filter[] = [
  { field: 'status', isExcluding: false, values: ['Packed', 'Shipped'] },
];

function bandOf(amount: number) {
  if (amount < 2000) {
    return BANDS[0];
  }
  if (amount <= 5000) {
    return BANDS[1];
  }
  return BANDS[2];
}

function valueOf(order: Order, field: Field) {
  if (field === 'amount') {
    return bandOf(order.amount);
  }
  return textOf(order, field);
}

function keeps(filter: Filter, order: Order) {
  if (filter.values.length === 0) {
    return true;
  }
  const isAmong = filter.values.includes(valueOf(order, filter.field));
  return isAmong !== filter.isExcluding;
}

function toggledIn(values: string[], value: string) {
  if (values.includes(value)) {
    return values.filter((kept) => kept !== value);
  }
  return [...values, value];
}

function verbOf(filter: Filter) {
  if (filter.isExcluding) {
    return 'is not';
  }
  return 'is';
}

function valuesTextOf(values: string[]) {
  const [first, second] = values;
  if (values.length === 0) {
    return 'any';
  }
  if (values.length === 1) {
    return first;
  }
  if (values.length === 2) {
    return `${first} or ${second}`;
  }
  return `${first} and ${values.length - 1} more`;
}

type FilterChipProps = {
  filter: Filter;
  onChange: (filter: Filter) => void;
  onRemove: () => void;
};

function FilterChip({ filter, onChange, onRemove }: FilterChipProps) {
  const { field, isExcluding, values } = filter;
  const label = COLUMN_LABEL[field];
  const verb = verbOf(filter);

  return (
    <li className={CHIP}>
      <span className='text-muted-foreground flex items-center pr-1 pl-3'>
        {label}
      </span>
      <button
        type='button'
        aria-label={`${label} ${verb}, switch`}
        className={cn(CHIP_PART, 'text-muted-foreground px-1.5')}
        onClick={() => onChange({ ...filter, isExcluding: !isExcluding })}
      >
        {verb}
      </button>
      <DropdownMenu>
        <DropdownMenuTrigger
          className={cn(CHIP_PART, 'font-medium')}
          aria-label={`Values for ${label}`}
        >
          <span className='truncate'>{valuesTextOf(values)}</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          {OPTIONS[field].map((value) => (
            <DropdownMenuCheckboxItem
              key={value}
              checked={values.includes(value)}
              onCheckedChange={() =>
                onChange({ ...filter, values: toggledIn(values, value) })
              }
            >
              {value}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <button
        type='button'
        aria-label={`Remove the ${label} filter`}
        className={cn(
          CHIP_PART,
          'text-muted-foreground hover:text-foreground pr-2.5 pl-1.5 [&_svg]:size-3'
        )}
        onClick={onRemove}
      >
        <XIcon />
      </button>
    </li>
  );
}

export default function DataGrid07() {
  const [filters, setFilters] = useState(FIRST_FILTERS);
  const orders = ORDERS.filter((order) =>
    filters.every((filter) => keeps(filter, order))
  );
  const used = filters.map((filter) => filter.field);
  const unused = FIELDS.filter((field) => !used.includes(field));
  const hasFilters = filters.length > 0;
  const count = countOf(orders.length, 'order');

  function add(field: Field) {
    const values = [OPTIONS[field][0]];
    setFilters([...filters, { field, isExcluding: false, values }]);
  }

  function change(changed: Filter) {
    const index = used.indexOf(changed.field);
    setFilters(filters.with(index, changed));
  }

  function remove(field: Field) {
    setFilters(filters.filter((filter) => filter.field !== field));
  }

  return (
    <section
      aria-label='Orders with filters'
      className={cn(GRID_CARD, 'max-w-4xl')}
    >
      <div className={TOOLBAR}>
        {hasFilters && (
          <ul aria-label='Filters' className='contents'>
            {filters.map((filter) => (
              <FilterChip
                key={filter.field}
                filter={filter}
                onChange={change}
                onRemove={() => remove(filter.field)}
              />
            ))}
          </ul>
        )}
        {unused.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger
              className={buttonVariants({ variant: 'ghost', size: 'sm' })}
            >
              <PlusIcon />
              Add filter
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {unused.map((field) => (
                <DropdownMenuItem key={field} onClick={() => add(field)}>
                  {COLUMN_LABEL[field]}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        <div className='ml-auto flex items-center gap-1'>
          <p role='status' className={cn(HINT, 'tabular-nums')}>
            {`${count}, ${amountText(totalOf(orders))}`}
          </p>
          {hasFilters && (
            <Button variant='ghost' size='sm' onClick={() => setFilters([])}>
              Clear all
            </Button>
          )}
        </div>
      </div>
      <div
        role='group'
        tabIndex={0}
        aria-label='Orders'
        className='hairline-t border-border focus-visible:ring-ring/25 min-h-80 overflow-x-auto outline-none focus-visible:ring-[3px] focus-visible:ring-inset'
      >
        <table className='w-full min-w-2xl border-separate border-spacing-0'>
          <thead>
            <tr>
              <ColumnHeads columns={COLUMNS} />
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className={ROW}>
                <OrderCells order={order} columns={COLUMNS} />
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && (
          <EmptyState
            title='No order matches'
            description='Loosen one of the filters above, or start again without any.'
            icon={<ListFilterIcon />}
          >
            <Button variant='outline' onClick={() => setFilters([])}>
              Clear filters
            </Button>
          </EmptyState>
        )}
      </div>
    </section>
  );
}
