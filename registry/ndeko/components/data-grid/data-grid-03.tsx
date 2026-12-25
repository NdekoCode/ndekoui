'use client';

import { useRef, useState } from 'react';

import {
  ChevronDownIcon,
  TagIcon,
  Trash2Icon,
  UndoIcon,
  UserRoundIcon,
  XIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button, buttonVariants } from '@/registry/ndeko/ui/button';
import { Checkbox } from '@/registry/ndeko/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';
import { EmptyState } from '@/registry/ndeko/ui/empty-state';

import {
  CELL,
  ColumnHeads,
  GRID_CARD,
  HEAD,
  HINT,
  OrderCells,
  ROW,
  TOOLBAR,
} from './_parts/cells';
import {
  COLUMNS,
  ORDERS,
  OWNERS,
  STATUSES,
  STATUS_LABEL,
  amountText,
  totalOf,
  type Order,
} from './_parts/orders';

const BAR =
  'surface-raised absolute inset-x-3 bottom-3 z-20 mx-auto flex w-fit max-w-[calc(100%-1.5rem)] flex-wrap items-center justify-center gap-1 rounded-xl p-1.5 transition-[opacity,translate] duration-200 ease-(--ease-out-strong) starting:translate-y-2 starting:opacity-0 motion-reduce:transition-opacity';

const PICK = 'flex size-full cursor-pointer items-center justify-center';

const MENU_TRIGGER = buttonVariants({ variant: 'ghost', size: 'sm' });

const FIRST_ORDERS = ORDERS.slice(0, 8);

type Notice = {
  text: string;
  before: Order[];
};

function summaryOf(orders: Order[], selected: number[]) {
  if (selected.length === 0) {
    return countOf(orders.length, 'order');
  }
  const chosen = orders.filter((order) => selected.includes(order.id));
  return `${chosen.length} selected, ${amountText(totalOf(chosen))}`;
}

/** The orders between two rows, both included. */
function rangeBetween(orders: Order[], anchor: number | null, id: number) {
  const ids = orders.map((order) => order.id);
  const to = ids.indexOf(id);
  if (anchor === null) {
    return [id];
  }
  const from = ids.indexOf(anchor);
  if (from < 0) {
    return [id];
  }
  const first = Math.min(from, to);
  const last = Math.max(from, to);
  return ids.slice(first, last + 1);
}

function stateOf(isSelected: boolean) {
  if (isSelected) {
    return 'selected';
  }
  return undefined;
}

type BulkBarProps = {
  count: number;
  onChange: (change: Partial<Order>, what: string) => void;
  onDelete: () => void;
  onClear: () => void;
};

function BulkBar({ count, onChange, onDelete, onClear }: BulkBarProps) {
  return (
    <div role='toolbar' aria-label='Actions on the selection' className={BAR}>
      <span className='px-2 text-xs font-medium tabular-nums'>
        {`${count} selected`}
      </span>
      <DropdownMenu>
        <DropdownMenuTrigger className={MENU_TRIGGER}>
          <TagIcon />
          Status
          <ChevronDownIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          {STATUSES.map((status) => (
            <DropdownMenuItem
              key={status}
              onClick={() => onChange({ status }, `set to ${status}`)}
            >
              {STATUS_LABEL[status]}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <DropdownMenu>
        <DropdownMenuTrigger className={MENU_TRIGGER}>
          <UserRoundIcon />
          Owner
          <ChevronDownIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          {OWNERS.map((owner) => (
            <DropdownMenuItem
              key={owner}
              onClick={() => onChange({ owner }, `given to ${owner}`)}
            >
              {owner}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <Button
        variant='ghost'
        size='sm'
        className='text-destructive-ink'
        onClick={onDelete}
      >
        <Trash2Icon />
        Delete
      </Button>
      <Button
        variant='ghost'
        size='icon-sm'
        aria-label='Clear the selection'
        onClick={onClear}
      >
        <XIcon />
      </Button>
    </div>
  );
}

export default function DataGrid03() {
  const [orders, setOrders] = useState(FIRST_ORDERS);
  const [selected, setSelected] = useState<number[]>([]);
  const [anchor, setAnchor] = useState<number | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const isShiftHeld = useRef(false);
  const isEmpty = orders.length === 0;
  const hasChoice = selected.length > 0;
  const isAll = !isEmpty && selected.length === orders.length;

  function touchedBy(id: number) {
    if (isShiftHeld.current) {
      return rangeBetween(orders, anchor, id);
    }
    return [id];
  }

  function pick(id: number) {
    const touched = touchedBy(id);
    const kept = selected.filter((other) => !touched.includes(other));
    setAnchor(id);
    if (selected.includes(id)) {
      setSelected(kept);
      return;
    }
    setSelected([...kept, ...touched]);
  }

  function pickAll() {
    if (isAll) {
      setSelected([]);
      return;
    }
    setSelected(orders.map((order) => order.id));
  }

  function clear() {
    setSelected([]);
    setAnchor(null);
  }

  function tell(what: string) {
    const count = countOf(selected.length, 'order');
    setNotice({ text: `${count} ${what}`, before: orders });
  }

  function changeSelected(change: Partial<Order>, what: string) {
    const changed = orders.map((order) => {
      if (!selected.includes(order.id)) {
        return order;
      }
      return { ...order, ...change };
    });
    setOrders(changed);
    tell(what);
  }

  function deleteSelected() {
    setOrders(orders.filter((order) => !selected.includes(order.id)));
    setSelected([]);
    tell('deleted');
  }

  function undo() {
    if (!notice) {
      return;
    }
    setOrders(notice.before);
    setNotice(null);
  }

  function pressKey(event: React.KeyboardEvent<HTMLElement>) {
    // NOTE: key presses inside an open menu also arrive here, through its portal.
    const isInside = event.currentTarget.contains(event.target as Node);
    if (isInside && event.key === 'Escape') {
      clear();
    }
  }

  return (
    <section
      aria-label='Orders with bulk actions'
      className={cn(GRID_CARD, 'relative max-w-4xl')}
      onKeyDown={pressKey}
    >
      <div className={TOOLBAR}>
        <h3 className='text-sm font-medium'>Orders</h3>
        <p role='status' className={cn(HINT, 'tabular-nums')}>
          {summaryOf(orders, selected)}
        </p>
        {notice && (
          <div className='ml-auto flex items-center gap-1'>
            <span role='status' className={HINT}>
              {notice.text}
            </span>
            <Button variant='ghost' size='sm' onClick={undo}>
              <UndoIcon />
              Undo
            </Button>
          </div>
        )}
      </div>
      <div
        role='group'
        tabIndex={0}
        aria-label='Orders'
        className='hairline-t border-border focus-visible:ring-ring/25 overflow-x-auto pb-14 outline-none focus-visible:ring-[3px] focus-visible:ring-inset'
      >
        <table className='w-full min-w-3xl border-separate border-spacing-0'>
          <thead>
            <tr>
              <th scope='col' className={cn(HEAD, 'w-10 pr-0')}>
                <span className={PICK}>
                  <Checkbox
                    checked={isAll}
                    indeterminate={hasChoice && !isAll}
                    disabled={isEmpty}
                    aria-label='Select every order'
                    onCheckedChange={pickAll}
                  />
                </span>
              </th>
              <ColumnHeads columns={COLUMNS} />
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => {
              const isSelected = selected.includes(order.id);
              return (
                <tr
                  key={order.id}
                  data-state={stateOf(isSelected)}
                  aria-selected={isSelected}
                  className={cn(ROW, 'select-none')}
                  onPointerDown={(event) => {
                    isShiftHeld.current = event.shiftKey;
                  }}
                  onClick={() => pick(order.id)}
                >
                  <td className={cn(CELL, 'w-10 pr-0')}>
                    <span
                      className={PICK}
                      onClick={(event) => event.stopPropagation()}
                    >
                      <Checkbox
                        checked={isSelected}
                        aria-label={`Select ${order.customer}`}
                        onCheckedChange={() => pick(order.id)}
                      />
                    </span>
                  </td>
                  <OrderCells order={order} columns={COLUMNS} />
                </tr>
              );
            })}
          </tbody>
        </table>
        {isEmpty && (
          <EmptyState
            title='No orders left'
            description='Undo the last change to bring them back.'
          />
        )}
      </div>
      {hasChoice && (
        <BulkBar
          count={selected.length}
          onChange={changeSelected}
          onDelete={deleteSelected}
          onClear={clear}
        />
      )}
    </section>
  );
}
