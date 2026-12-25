'use client';

import { useState } from 'react';

import { ChevronRightIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { Segments } from '@/registry/ndeko/ui/segments';

import {
  ColumnHeads,
  GRID_CARD,
  OrderCells,
  ROW,
  TOOLBAR,
} from './_parts/cells';
import {
  COLUMN_LABEL,
  ORDERS,
  amountText,
  textOf,
  totalOf,
  type Column,
  type Order,
} from './_parts/orders';

type Grouping = 'status' | 'region' | 'owner';

const GROUPINGS: Grouping[] = ['status', 'region', 'owner'];

const GROUPING_SEGMENTS = GROUPINGS.map((column) => ({
  value: column,
  label: COLUMN_LABEL[column],
}));

const SHOWN: Column[] = ['customer', 'region', 'status', 'owner', 'amount'];

const TOTAL = totalOf(ORDERS);

const GROUP_ROW =
  'bg-foreground/[0.025] hover:bg-foreground/[0.045] transition-colors duration-150';

const GROUP_CELL = 'hairline-b border-border h-10 px-3 text-[13px]';

const FOLD =
  'focus-visible:ring-ring/40 flex w-full cursor-pointer items-center gap-2 rounded-md text-left outline-none focus-visible:ring-[3px] [&_svg]:size-4';

const CHEVRON =
  'text-muted-foreground transition-transform duration-200 ease-(--ease-out-strong) motion-reduce:transition-none in-aria-expanded:rotate-90';

const SHARE =
  'bg-primary block h-1 origin-left rounded-full transition-transform duration-200 motion-reduce:transition-none';

const TOTAL_CELL = 'h-11 px-3 text-[13px] font-semibold';

type Group = {
  name: string;
  orders: Order[];
  total: number;
};

/** The heaviest group comes first. */
function groupsBy(column: Column): Group[] {
  const names = new Set(ORDERS.map((order) => textOf(order, column)));
  const groups = [...names].map((name) => {
    const orders = ORDERS.filter((order) => textOf(order, column) === name);
    return { name, orders, total: totalOf(orders) };
  });
  return groups.sort((first, second) => second.total - first.total);
}

function foldLabelOf(hasClosed: boolean) {
  if (hasClosed) {
    return 'Open every group';
  }
  return 'Close every group';
}

type GroupHeadProps = {
  group: Group;
  isOpen: boolean;
  onToggle: () => void;
};

function GroupHead({ group, isOpen, onToggle }: GroupHeadProps) {
  const share = group.total / TOTAL;
  const percent = Math.round(share * 100);

  return (
    <tr className={GROUP_ROW}>
      <th
        scope='rowgroup'
        colSpan={2}
        className={cn(GROUP_CELL, 'text-left font-medium')}
      >
        <button
          type='button'
          aria-expanded={isOpen}
          className={FOLD}
          onClick={onToggle}
        >
          <ChevronRightIcon className={CHEVRON} />
          <span className='truncate'>{group.name}</span>
          <span className='text-muted-foreground shrink-0 text-xs font-normal tabular-nums'>
            {countOf(group.orders.length, 'order')}
          </span>
        </button>
      </th>
      <td className={GROUP_CELL}>
        <span
          role='img'
          aria-label={`${percent}% of the total`}
          className='bg-foreground/[0.06] block w-full max-w-28 overflow-hidden rounded-full'
        >
          <span
            className={SHARE}
            style={{ transform: `scaleX(${share.toFixed(3)})` }}
          />
        </span>
      </td>
      <td className={cn(GROUP_CELL, 'text-right font-medium tabular-nums')}>
        {amountText(group.total)}
      </td>
    </tr>
  );
}

export default function DataGrid05() {
  const [grouping, setGrouping] = useState<Grouping>('status');
  const [closed, setClosed] = useState(['Draft']);
  const groups = groupsBy(grouping);
  const columns = SHOWN.filter((column) => column !== grouping);
  const hasClosed = closed.length > 0;

  function choose(next: Grouping) {
    setGrouping(next);
    setClosed([]);
  }

  function toggle(name: string) {
    if (closed.includes(name)) {
      setClosed(closed.filter((kept) => kept !== name));
      return;
    }
    setClosed([...closed, name]);
  }

  function foldAll() {
    if (hasClosed) {
      setClosed([]);
      return;
    }
    setClosed(groups.map((group) => group.name));
  }

  return (
    <section
      aria-label='Orders by group'
      className={cn(GRID_CARD, 'max-w-3xl')}
    >
      <div className={TOOLBAR}>
        <Segments
          label='Group orders by'
          value={grouping}
          segments={GROUPING_SEGMENTS}
          onValueChange={choose}
        />
        <Button variant='ghost' size='sm' className='ml-auto' onClick={foldAll}>
          {foldLabelOf(hasClosed)}
        </Button>
      </div>
      <div
        role='group'
        tabIndex={0}
        aria-label='Orders'
        className='hairline-t border-border focus-visible:ring-ring/25 overflow-x-auto outline-none focus-visible:ring-[3px] focus-visible:ring-inset'
      >
        <table className='w-full min-w-2xl table-fixed border-separate border-spacing-0'>
          <thead>
            <tr>
              <ColumnHeads columns={columns} />
            </tr>
          </thead>
          {groups.map((group) => {
            const isOpen = !closed.includes(group.name);
            return (
              <tbody key={group.name}>
                <GroupHead
                  group={group}
                  isOpen={isOpen}
                  onToggle={() => toggle(group.name)}
                />
                {isOpen &&
                  group.orders.map((order) => (
                    <tr key={order.id} className={ROW}>
                      <OrderCells
                        order={order}
                        columns={columns}
                        className='first:pl-9'
                      />
                    </tr>
                  ))}
              </tbody>
            );
          })}
          <tfoot>
            <tr>
              <th
                scope='row'
                colSpan={3}
                className={cn(TOTAL_CELL, 'text-left')}
              >
                {`Total of ${ORDERS.length} orders`}
              </th>
              <td className={cn(TOTAL_CELL, 'text-right tabular-nums')}>
                {amountText(TOTAL)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
