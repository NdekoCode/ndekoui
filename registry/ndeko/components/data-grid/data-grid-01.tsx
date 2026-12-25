'use client';

import { useState } from 'react';

import {
  ArrowDownIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  RotateCcwIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';

import {
  GRID_CARD,
  HEAD,
  HINT,
  OrderCells,
  ROW,
  TOOLBAR,
} from './_parts/cells';
import {
  COLUMNS,
  COLUMN_LABEL,
  ORDERS,
  alignClassOf,
  compareOrders,
  textOf,
  type Column,
  type Order,
} from './_parts/orders';
import { ResizeEdge, clampedWidth } from './_parts/resize-edge';

const SORT_BUTTON =
  'hover:text-foreground focus-visible:ring-ring/40 flex h-7 max-w-full cursor-pointer items-center gap-1 rounded-md outline-none transition-colors duration-150 focus-visible:ring-[3px] data-sorted:text-foreground [&_svg]:size-3.5 [&_svg]:shrink-0';

const RANK =
  'bg-foreground/[0.06] flex size-4 items-center justify-center rounded-sm text-[11px] tabular-nums';

const LETTER_WIDTH = 7;

const CELL_ROOM = 56;

type SortKey = {
  column: Column;
  isDescending: boolean;
};

const FIRST_SORTING: SortKey[] = [{ column: 'due', isDescending: false }];

const FIRST_WIDTHS: Record<Column, number> = {
  customer: 190,
  region: 116,
  status: 116,
  owner: 160,
  due: 116,
  amount: 120,
};

function fittedWidthOf(column: Column) {
  const lengths = ORDERS.map((order) => textOf(order, column).length);
  const letters = Math.max(...lengths);
  return clampedWidth(letters * LETTER_WIDTH + CELL_ROOM);
}

/** A column goes from ascending to descending, then out of the sorting. */
function nextKeysOf(current: SortKey | undefined, column: Column) {
  if (!current) {
    return [{ column, isDescending: false }];
  }
  if (!current.isDescending) {
    return [{ column, isDescending: true }];
  }
  return [];
}

function nextSortingOf(
  sorting: SortKey[],
  column: Column,
  keepsOthers: boolean
): SortKey[] {
  const position = sorting.findIndex((key) => key.column === column);
  const next = nextKeysOf(sorting[position], column);
  if (!keepsOthers) {
    return next;
  }
  if (position < 0) {
    return [...sorting, ...next];
  }
  return sorting.toSpliced(position, 1, ...next);
}

function compareBy(first: Order, second: Order, sorting: SortKey[]) {
  for (const key of sorting) {
    const order = compareOrders(first, second, key.column);
    if (order === 0) {
      continue;
    }
    if (key.isDescending) {
      return -order;
    }
    return order;
  }
  return first.id - second.id;
}

function ariaSortOf(key: SortKey | undefined) {
  if (!key) {
    return 'none';
  }
  if (key.isDescending) {
    return 'descending';
  }
  return 'ascending';
}

function sortingTextOf(sorting: SortKey[]) {
  if (sorting.length === 0) {
    return 'In order of number';
  }
  const names = sorting.map((key) => COLUMN_LABEL[key.column].toLowerCase());
  return `Sorted by ${names.join(', then ')}`;
}

function isFirstLayout(widths: Record<Column, number>, sorting: SortKey[]) {
  const hasFirstWidths = COLUMNS.every(
    (column) => widths[column] === FIRST_WIDTHS[column]
  );
  const [firstKey] = sorting;
  const isByDue = sorting.length === 1 && firstKey.column === 'due';
  return hasFirstWidths && isByDue && !firstKey.isDescending;
}

function SortGlyph({ sortKey }: { sortKey?: SortKey }) {
  if (!sortKey) {
    return <ArrowUpDownIcon className='opacity-40' />;
  }
  if (sortKey.isDescending) {
    return <ArrowDownIcon />;
  }
  return <ArrowUpIcon />;
}

type HeadProps = {
  column: Column;
  width: number;
  sorting: SortKey[];
  onSort: (keepsOthers: boolean) => void;
  onResize: (width: number) => void;
};

function Head({ column, width, sorting, onSort, onResize }: HeadProps) {
  const label = COLUMN_LABEL[column];
  const position = sorting.findIndex((key) => key.column === column);
  const sortKey = sorting[position];
  const isRanked = sorting.length > 1 && position >= 0;

  return (
    <th
      scope='col'
      aria-sort={ariaSortOf(sortKey)}
      style={{ width }}
      className={cn(HEAD, 'relative', alignClassOf(column))}
    >
      <button
        type='button'
        data-sorted={Boolean(sortKey) || undefined}
        className={SORT_BUTTON}
        onClick={(event) => onSort(event.shiftKey)}
      >
        <span className='truncate'>{label}</span>
        <SortGlyph sortKey={sortKey} />
        {isRanked && <span className={RANK}>{position + 1}</span>}
      </button>
      <ResizeEdge
        width={width}
        label={`Width of ${label}`}
        onResize={onResize}
        onFit={() => onResize(fittedWidthOf(column))}
      />
    </th>
  );
}

export default function DataGrid01() {
  const [widths, setWidths] = useState(FIRST_WIDTHS);
  const [sorting, setSorting] = useState(FIRST_SORTING);
  const orders = ORDERS.toSorted((first, second) =>
    compareBy(first, second, sorting)
  );
  let totalWidth = 0;
  for (const column of COLUMNS) {
    totalWidth += widths[column];
  }

  function reset() {
    setWidths(FIRST_WIDTHS);
    setSorting(FIRST_SORTING);
  }

  return (
    <section aria-label='Orders' className={cn(GRID_CARD, 'max-w-4xl')}>
      <div className={TOOLBAR}>
        <h3 className='text-sm font-medium'>Orders</h3>
        <p role='status' className={HINT}>
          {sortingTextOf(sorting)}
        </p>
        <Button
          variant='ghost'
          size='sm'
          className='ml-auto'
          disabled={isFirstLayout(widths, sorting)}
          onClick={reset}
        >
          <RotateCcwIcon />
          Reset layout
        </Button>
      </div>
      <div className='hairline-t border-border overflow-x-auto'>
        <table
          className='table-fixed border-separate border-spacing-0'
          style={{ width: `max(100%, ${totalWidth}px)` }}
        >
          <thead>
            <tr>
              {COLUMNS.map((column) => (
                <Head
                  key={column}
                  column={column}
                  width={widths[column]}
                  sorting={sorting}
                  onSort={(keepsOthers) =>
                    setSorting(nextSortingOf(sorting, column, keepsOthers))
                  }
                  onResize={(width) =>
                    setWidths({ ...widths, [column]: width })
                  }
                />
              ))}
            </tr>
          </thead>
          <tbody className='[&>tr:last-child>td]:border-b-0'>
            {orders.map((order) => (
              <tr key={order.id} className={ROW}>
                <OrderCells order={order} columns={COLUMNS} />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={cn(HINT, 'hairline-t border-border px-3 py-2')}>
        Hold Shift to sort by a second column. Double click an edge to fit its
        content.
      </p>
    </section>
  );
}
