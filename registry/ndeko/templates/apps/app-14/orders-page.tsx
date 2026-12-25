'use client';

import { cn } from '@/registry/ndeko/lib/utils';
import { Segments } from '@/registry/ndeko/ui/segments';

import { customerOf } from './data';
import { focusLater } from './dom';
import { moneyOf } from './format';
import {
  figuresOf,
  itemsLabelOf,
  shownOrdersOf,
  shownTotalOf,
  stageSegmentsOf,
  totalOf,
  withOpen,
  withStep,
  type Order,
  type Shop,
  type ShopProps,
  type StageFilter,
} from './model';
import { OrderDetail } from './order-detail';
import { EmptyList, SearchField, StageBadge } from './parts';

export const OPEN_ROW =
  "[aria-label='Order list, arrow keys move between orders'] [aria-pressed='true']";

const LIST_SIDE =
  'min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-y-auto p-4 @2xl:p-5';

const DETAIL_SIDE =
  'bg-background min-h-0 min-w-0 flex-1 flex-col @5xl:w-[25rem] @5xl:flex-none @5xl:border-l @5xl:border-border';

const ROW =
  'grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 rounded-lg px-3 py-2.5 text-start text-[13px] outline-none transition-colors duration-150 focus-visible:ring-[3px] focus-visible:ring-ring/25 @2xl:grid-cols-[4rem_minmax(0,1fr)_5rem_6rem_6rem]';

const STEPS: Partial<Record<string, number>> = {
  ArrowDown: 1,
  ArrowUp: -1,
};

function listSideOf(isDetailShown: boolean) {
  if (isDetailShown) {
    return 'hidden @5xl:flex';
  }
  return 'flex';
}

function detailSideOf(isDetailShown: boolean) {
  if (isDetailShown) {
    return 'flex';
  }
  return 'hidden @5xl:flex';
}

function rowLookOf(isOpen: boolean) {
  if (isOpen) {
    return 'bg-primary/[0.08]';
  }
  return 'hover:bg-foreground/[0.03]';
}

function Figures({ shop }: { shop: Shop }) {
  return (
    <dl className='bg-card hairline-ring ring-border grid grid-cols-2 gap-x-4 gap-y-4 rounded-xl px-4 py-3.5 shadow-[0_1px_2px_rgb(0_0_0/0.04)] @2xl:grid-cols-4'>
      {figuresOf(shop).map((figure) => (
        <div key={figure.label} className='flex min-w-0 flex-col gap-0.5'>
          <dt className='text-muted-foreground text-xs'>{figure.label}</dt>
          <dd className='text-lg font-semibold tabular-nums'>{figure.value}</dd>
          <dd className='text-muted-foreground truncate text-xs tabular-nums'>
            {figure.hint}
          </dd>
        </div>
      ))}
    </dl>
  );
}

type OrderButtonProps = {
  order: Order;
  isOpen: boolean;
  onOpen: () => void;
};

function OrderButton({ order, isOpen, onOpen }: OrderButtonProps) {
  return (
    <button
      type='button'
      aria-pressed={isOpen}
      onClick={onOpen}
      className={cn(ROW, rowLookOf(isOpen))}
    >
      <span className='text-muted-foreground order-3 text-xs tabular-nums @2xl:order-none @2xl:text-[13px]'>
        #{order.number}
      </span>
      <span className='order-1 flex min-w-0 flex-col @2xl:order-none'>
        <span className='truncate font-medium'>
          {customerOf(order.customer).name}
        </span>
        <span className='text-muted-foreground hidden truncate text-xs tabular-nums @2xl:block'>
          {order.placed}
        </span>
      </span>
      <span className='text-muted-foreground hidden text-xs @2xl:block'>
        {itemsLabelOf(order)}
      </span>
      <span className='order-4 justify-self-end @2xl:order-none @2xl:justify-self-start'>
        <StageBadge stage={order.stage} />
      </span>
      <span className='order-2 text-end font-medium tabular-nums @2xl:order-none'>
        {moneyOf(totalOf(order))}
      </span>
    </button>
  );
}

function OrderList({ shop, setShop }: ShopProps) {
  const orders = shownOrdersOf(shop);

  function clearFilters() {
    setShop((current) => ({ ...current, orderQuery: '', stageFilter: 'all' }));
  }

  function open(number: number) {
    setShop((current) => withOpen(current, number));
  }

  function walk(event: React.KeyboardEvent) {
    const step = STEPS[event.key];
    if (step === undefined) {
      return;
    }
    event.preventDefault();
    setShop((current) => withStep(current, step));
    focusLater(OPEN_ROW);
  }

  if (orders.length === 0) {
    return (
      <EmptyList
        title='No order matches'
        line='Try another name, or look at every stage again.'
        action='Show all orders'
        onAction={clearFilters}
      />
    );
  }

  return (
    <>
      <div
        role='group'
        aria-label='Order list, arrow keys move between orders'
        onKeyDown={walk}
        className='flex flex-col gap-px'
      >
        {orders.map((order) => (
          <OrderButton
            key={order.number}
            order={order}
            isOpen={order.number === shop.openOrder}
            onOpen={() => open(order.number)}
          />
        ))}
      </div>
      <p className='text-muted-foreground flex justify-between px-3 py-2 text-xs'>
        Total shown, without cancelled orders
        <span className='text-foreground font-medium tabular-nums'>
          {shownTotalOf(shop)}
        </span>
      </p>
    </>
  );
}

export function OrdersPage({ shop, setShop }: ShopProps) {
  const { isDetailShown, orderQuery, stageFilter } = shop;

  function changeStage(next: StageFilter) {
    setShop((current) => ({ ...current, stageFilter: next }));
  }

  function changeQuery(next: string) {
    setShop((current) => ({ ...current, orderQuery: next }));
  }

  return (
    <div className='flex min-h-0 flex-1'>
      <section
        aria-label='Orders'
        className={cn(LIST_SIDE, listSideOf(isDetailShown))}
      >
        <Figures shop={shop} />
        <div className='flex flex-col gap-3 @2xl:flex-row @2xl:items-center @2xl:justify-between'>
          <div className='-mx-1 overflow-x-auto px-1 py-0.5'>
            <Segments
              label='Stage'
              value={stageFilter}
              segments={stageSegmentsOf(shop)}
              onValueChange={changeStage}
              className='w-max'
            />
          </div>
          <SearchField
            label='Search name or number'
            value={orderQuery}
            onChange={changeQuery}
          />
        </div>
        <div className='bg-card hairline-ring ring-border rounded-xl p-1 shadow-[0_1px_2px_rgb(0_0_0/0.04)]'>
          <OrderList shop={shop} setShop={setShop} />
        </div>
      </section>
      <section
        aria-label='Order detail'
        className={cn(DETAIL_SIDE, detailSideOf(isDetailShown))}
      >
        <OrderDetail shop={shop} setShop={setShop} />
      </section>
    </div>
  );
}
