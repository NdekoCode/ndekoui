'use client';

import { useId, useState, type FormEvent, type KeyboardEvent } from 'react';

import {
  InboxIcon,
  PencilIcon,
  UndoIcon,
  XIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { AnimatedSize } from '@/registry/ndeko/ui/animated-size';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import { focusOn } from '@/registry/ndeko/ui/page-moves';
import { figureOf } from '@/registry/ndeko/ui/sparkline';

import { Panel, SIMULATED } from './_parts/panel';
import {
  KIND_WORDS,
  priceFrom,
  quantityFrom,
  SIDE_INKS,
  SIDE_WORDS,
  type Order,
} from './_parts/ticket';

const ROW =
  'rounded-lg px-3 py-3 transition-[background-color,opacity] duration-200 data-editing:bg-foreground/[0.03]';

const FILL_TRACK =
  'bg-foreground/[0.07] relative block h-1 w-full overflow-hidden rounded-full';

const FILL =
  'bg-primary absolute inset-0 origin-left rounded-full transition-transform duration-300 ease-(--ease-out-strong) motion-reduce:transition-none';

const TITLE =
  'text-[13px] font-medium tabular-nums transition-colors duration-150';

const PROBLEM =
  'text-destructive-ink mt-1.5 text-xs text-pretty transition-opacity duration-150 starting:opacity-0';

const EMPTY =
  'flex h-56 flex-col items-center justify-center gap-3 px-6 text-center transition-opacity duration-200 starting:opacity-0';

type OpenOrder = Order & {
  id: number;
  filled: number;
  isCancelled: boolean;
};

const ORDERS: readonly OpenOrder[] = [
  {
    id: 1,
    symbol: 'HLDN',
    side: 'buy',
    kind: 'limit',
    quantity: 60,
    filled: 24,
    price: 182.5,
    isCancelled: false,
  },
  {
    id: 2,
    symbol: 'KAIO',
    side: 'sell',
    kind: 'stop',
    quantity: 120,
    filled: 0,
    price: 84,
    isCancelled: false,
  },
  {
    id: 3,
    symbol: 'SLTA',
    side: 'sell',
    kind: 'limit',
    quantity: 28,
    filled: 7,
    price: 134.2,
    isCancelled: false,
  },
  {
    id: 4,
    symbol: 'NVRA',
    side: 'buy',
    kind: 'limit',
    quantity: 150,
    filled: 0,
    price: 55.8,
    isCancelled: false,
  },
];

type Draft = {
  id: number;
  quantity: string;
  price: string;
};

function draftOf(order: OpenOrder): Draft {
  return {
    id: order.id,
    quantity: String(order.quantity),
    price: order.price.toFixed(2),
  };
}

function draftFor(order: OpenOrder, draft: Draft | null) {
  if (draft?.id === order.id) {
    return draft;
  }
  return null;
}

function problemOf(draft: Draft, order: OpenOrder) {
  const quantity = quantityFrom(draft.quantity);
  if (quantity === null) {
    return 'Enter a whole number of shares';
  }
  if (quantity <= order.filled) {
    return `${order.filled} shares are already filled, enter more than that`;
  }
  if (priceFrom(draft.price) === null) {
    return 'Enter a price above zero';
  }
  return null;
}

function changedBy(order: OpenOrder, draft: Draft): OpenOrder {
  const quantity = quantityFrom(draft.quantity) ?? order.quantity;
  const price = priceFrom(draft.price) ?? order.price;
  return { ...order, quantity, price };
}

function countWordsOf(count: number) {
  if (count === 1) {
    return '1 order working';
  }
  return `${count} orders working`;
}

function orderTitleOf(order: OpenOrder) {
  return `${SIDE_WORDS[order.side]} ${order.quantity} ${order.symbol}`;
}

function orderTermsOf(order: OpenOrder) {
  return `${KIND_WORDS[order.kind]} at ${figureOf(order.price, 2)}`;
}

function filledWordsOf(order: OpenOrder) {
  if (order.isCancelled) {
    return 'Cancelled';
  }
  if (order.filled === 0) {
    return 'Waiting';
  }
  return `${order.filled} of ${order.quantity} filled`;
}

function fillStyleOf(order: OpenOrder) {
  const share = order.filled / order.quantity;
  return { transform: `scaleX(${share.toFixed(3)})` };
}

function titleClassOf(order: OpenOrder) {
  if (order.isCancelled) {
    return cn(TITLE, 'text-muted-foreground line-through');
  }
  return cn(TITLE, SIDE_INKS[order.side]);
}

type OrderRowProps = {
  order: OpenOrder;
  draft: Draft | null;
  onDraft: (draft: Draft | null) => void;
  onChange: (order: OpenOrder) => void;
};

function OrderRow({ order, draft, onDraft, onChange }: OrderRowProps) {
  const [error, setError] = useState<string | null>(null);
  const editId = useId();
  const title = orderTitleOf(order);
  const isEditing = draft !== null;
  const hasError = error !== null;

  const closeEditor = () => {
    onDraft(null);
    focusOn(editId);
  };

  const save = (event: FormEvent) => {
    event.preventDefault();
    if (!draft) {
      return;
    }
    const problem = problemOf(draft, order);
    setError(problem);
    if (problem === null) {
      onChange(changedBy(order, draft));
      closeEditor();
    }
  };

  const stopOnEscape = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      setError(null);
      closeEditor();
    }
  };

  const toggleEditor = () => {
    setError(null);
    if (isEditing) {
      onDraft(null);
      return;
    }
    onDraft(draftOf(order));
  };

  const cancel = () => {
    onDraft(null);
    onChange({ ...order, isCancelled: true });
  };

  return (
    <li className={ROW} data-editing={isEditing || undefined}>
      <div className='flex items-center gap-3'>
        <div className='flex min-w-0 flex-1 flex-col gap-1.5'>
          <div className='flex items-baseline justify-between gap-2'>
            <span className={titleClassOf(order)}>{title}</span>
            <span className='text-muted-foreground text-xs tabular-nums'>
              {orderTermsOf(order)}
            </span>
          </div>
          <div className='flex items-center gap-3'>
            <span aria-hidden='true' className={FILL_TRACK}>
              <span className={FILL} style={fillStyleOf(order)} />
            </span>
            <span className='text-muted-foreground shrink-0 text-xs tabular-nums'>
              {filledWordsOf(order)}
            </span>
          </div>
        </div>
        <div className='flex shrink-0 items-center gap-0.5'>
          {order.isCancelled ? (
            <Button
              variant='ghost'
              size='sm'
              onClick={() => onChange({ ...order, isCancelled: false })}
            >
              <UndoIcon className='size-3.5' />
              Undo
            </Button>
          ) : (
            <>
              <Button
                variant='ghost'
                size='icon-sm'
                id={editId}
                aria-label={`Edit: ${title}`}
                aria-expanded={isEditing}
                onClick={toggleEditor}
              >
                <PencilIcon className='size-3.5' />
              </Button>
              <Button
                variant='ghost'
                size='icon-sm'
                aria-label={`Cancel: ${title}`}
                onClick={cancel}
              >
                <XIcon className='size-3.5' />
              </Button>
            </>
          )}
        </div>
      </div>
      <AnimatedSize>
        {draft && (
          <form
            noValidate
            onSubmit={save}
            onKeyDown={stopOnEscape}
            className='p-0.5 pt-3'
          >
            <div className='flex items-end gap-2'>
              <Field invalid={hasError} className='min-w-0 flex-1 gap-0'>
                <FieldLabel className='mb-1.5'>Shares</FieldLabel>
                <Input
                  inputMode='numeric'
                  className='tabular-nums'
                  value={draft.quantity}
                  onValueChange={(quantity) => onDraft({ ...draft, quantity })}
                />
              </Field>
              <Field invalid={hasError} className='min-w-0 flex-1 gap-0'>
                <FieldLabel className='mb-1.5'>Price</FieldLabel>
                <Input
                  inputMode='decimal'
                  className='tabular-nums'
                  value={draft.price}
                  onValueChange={(price) => onDraft({ ...draft, price })}
                />
              </Field>
              <Button type='submit'>Save order</Button>
            </div>
            {hasError && (
              <p role='alert' className={PROBLEM}>
                {error}
              </p>
            )}
          </form>
        )}
      </AnimatedSize>
    </li>
  );
}

export default function Trading07() {
  const [orders, setOrders] = useState(ORDERS);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [spoken, setSpoken] = useState('');
  const working = orders.filter((order) => !order.isCancelled);
  const hasCancelled = working.length < orders.length;

  const change = (next: OpenOrder) => {
    const changed = orders.map((order) => {
      if (order.id === next.id) {
        return next;
      }
      return order;
    });
    setOrders(changed);
    setSpoken(`${orderTitleOf(next)}: ${filledWordsOf(next)}`);
  };

  const clearCancelled = () => {
    setDraft(null);
    setOrders(working);
  };

  return (
    <Panel
      title='Open orders'
      note={SIMULATED}
      className='max-w-md'
      actions={
        <Badge variant='outline' className='tabular-nums'>
          {countWordsOf(working.length)}
        </Badge>
      }
    >
      {orders.length === 0 ? (
        <div className={EMPTY}>
          <span className='keycap-3d text-muted-foreground flex size-9 items-center justify-center rounded-lg'>
            <InboxIcon className='size-4' />
          </span>
          <p className='text-[13px] font-medium'>No orders are waiting</p>
          <Button variant='outline' size='sm' onClick={() => setOrders(ORDERS)}>
            Bring the orders back
          </Button>
        </div>
      ) : (
        <ul className='flex flex-col px-1 pb-2'>
          {orders.map((order) => (
            <OrderRow
              key={order.id}
              order={order}
              draft={draftFor(order, draft)}
              onDraft={setDraft}
              onChange={change}
            />
          ))}
        </ul>
      )}
      <AnimatedSize>
        {hasCancelled && (
          <div className='px-4 pb-4'>
            <Button
              variant='outline'
              size='sm'
              className='w-full'
              onClick={clearCancelled}
            >
              Clear cancelled orders
            </Button>
          </div>
        )}
      </AnimatedSize>
      <LiveRegion message={spoken} />
    </Panel>
  );
}
