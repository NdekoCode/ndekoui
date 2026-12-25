import { cn } from '@/registry/ndeko/lib/utils';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Badge } from '@/registry/ndeko/ui/badge';

import {
  COLUMN_LABEL,
  STATUS_LABEL,
  alignClassOf,
  textOf,
  type Column,
  type Order,
} from './orders';

export const GRID_CARD =
  'bg-card hairline-ring ring-border w-full overflow-hidden rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

export const HEAD =
  'text-muted-foreground bg-card hairline-b border-border h-9 px-3 text-xs font-medium whitespace-nowrap';

export const CELL = 'hairline-b border-border h-10 truncate px-3 text-[13px]';

export const ROW =
  'hover:bg-foreground/[0.025] data-[state=selected]:bg-primary/[0.06] transition-colors duration-150';

export const HINT = 'text-muted-foreground text-xs';

export const TOOLBAR = 'flex min-h-12 flex-wrap items-center gap-2 px-3 py-2';

const STATUS_VARIANT = {
  draft: 'secondary',
  packed: 'info',
  shipped: 'success',
  late: 'warning',
} as const;

function OrderCell({ order, column }: { order: Order; column: Column }) {
  if (column === 'status') {
    return (
      <Badge variant={STATUS_VARIANT[order.status]}>
        {STATUS_LABEL[order.status]}
      </Badge>
    );
  }
  if (column === 'owner') {
    return (
      <span className='flex min-w-0 items-center gap-2'>
        <Avatar seed={order.owner} className='size-5' />
        <span className='truncate'>{order.owner}</span>
      </span>
    );
  }
  if (column === 'customer') {
    return <span className='font-medium'>{order.customer}</span>;
  }
  return textOf(order, column);
}

type OrderCellsProps = {
  order: Order;
  columns: Column[];
  className?: string;
};

export function OrderCells({ order, columns, className }: OrderCellsProps) {
  return columns.map((column) => (
    <td key={column} className={cn(CELL, className, alignClassOf(column))}>
      <OrderCell order={order} column={column} />
    </td>
  ));
}

export function ColumnHeads({ columns }: { columns: Column[] }) {
  return columns.map((column) => (
    <th key={column} scope='col' className={cn(HEAD, alignClassOf(column))}>
      {COLUMN_LABEL[column]}
    </th>
  ));
}
