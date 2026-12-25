'use client';

import { ArrowLeftIcon, MapPinIcon } from '@/registry/ndeko/lib/icons';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import { Checkbox } from '@/registry/ndeko/ui/checkbox';

import { customerOf } from './data';
import { moneyOf } from './format';
import { FulfilmentCard, StepTrack } from './fulfilment';
import {
  currentOf,
  lineRowsOf,
  lineTotalOf,
  subtotalOf,
  totalOf,
  withDetailClosed,
  withOrdersOf,
  withPickToggled,
  type LineRow,
  type ShopProps,
} from './model';
import { ProductTile, StageBadge } from './parts';

type LineItemProps = {
  row: LineRow;
  canPick: boolean;
  onToggle: () => void;
};

function LineItem({ row, canPick, onToggle }: LineItemProps) {
  const { item, shortage } = row;

  return (
    <li className='flex items-center gap-3 py-2'>
      {canPick && (
        <Checkbox
          checked={row.isPicked}
          onCheckedChange={onToggle}
          aria-label={`Picked ${item.name}`}
        />
      )}
      <ProductTile kind={item.kind} />
      <div className='flex min-w-0 flex-1 flex-col'>
        <span className='truncate text-[13px] font-medium'>{item.name}</span>
        {shortage && (
          <span className='text-destructive-ink text-xs'>{shortage}</span>
        )}
        {!shortage && (
          <span className='text-muted-foreground text-xs tabular-nums'>
            {item.sku}, {row.quantity} ordered
          </span>
        )}
      </div>
      <span className='text-[13px] tabular-nums'>
        {moneyOf(lineTotalOf(row))}
      </span>
    </li>
  );
}

function AmountRow({ label, cents }: { label: string; cents: number }) {
  return (
    <div className='flex justify-between gap-3'>
      <dt className='text-muted-foreground'>{label}</dt>
      <dd className='tabular-nums'>{moneyOf(cents)}</dd>
    </div>
  );
}

export function OrderDetail({ shop, setShop }: ShopProps) {
  const order = currentOf(shop);

  if (!order) {
    return (
      <div className='text-muted-foreground flex flex-1 items-center justify-center p-8 text-center text-[13px]'>
        Pick an order to see what it needs
      </div>
    );
  }

  const customer = customerOf(order.customer);
  const canPick = order.stage === 'new';

  function togglePicked(index: number) {
    setShop((current) => withPickToggled(current, index));
  }

  function showAllOrders() {
    setShop((current) => withOrdersOf(current, customer.name));
  }

  return (
    <>
      <header className='flex shrink-0 items-center gap-2 px-4 py-3'>
        <Button
          variant='ghost'
          size='icon-sm'
          aria-label='Back to the orders'
          onClick={() => setShop(withDetailClosed)}
          className='@5xl:hidden'
        >
          <ArrowLeftIcon />
        </Button>
        <div className='flex min-w-0 flex-1 flex-col'>
          <h2 className='text-sm font-medium tabular-nums'>
            Order #{order.number}
          </h2>
          <p className='text-muted-foreground text-xs tabular-nums'>
            Placed {order.placed}
          </p>
        </div>
        <StageBadge stage={order.stage} />
      </header>
      <div className='flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 pb-5'>
        <StepTrack stage={order.stage} />
        <FulfilmentCard
          key={order.number}
          order={order}
          shop={shop}
          setShop={setShop}
        />
        <section aria-label='Items'>
          <h3 className='text-[13px] font-medium'>Items</h3>
          <ul className='flex flex-col'>
            {lineRowsOf(shop, order).map((row, index) => (
              <LineItem
                key={row.product}
                row={row}
                canPick={canPick}
                onToggle={() => togglePicked(index)}
              />
            ))}
          </ul>
          <dl className='bg-foreground/[0.03] mt-2 flex flex-col gap-1.5 rounded-lg px-3 py-2.5 text-[13px]'>
            <AmountRow label='Items' cents={subtotalOf(order)} />
            <AmountRow label='Shipping' cents={order.shipping} />
            <div className='flex justify-between gap-3 font-medium'>
              <dt>Total</dt>
              <dd className='tabular-nums'>{moneyOf(totalOf(order))}</dd>
            </div>
          </dl>
        </section>
        <section aria-label='Customer' className='flex flex-col gap-3'>
          <h3 className='text-[13px] font-medium'>Customer</h3>
          <div className='flex items-center gap-2.5'>
            <Avatar seed={customer.name} className='size-8' />
            <div className='flex min-w-0 flex-1 flex-col'>
              <span className='truncate text-[13px] font-medium'>
                {customer.name}
              </span>
              <span className='text-muted-foreground truncate text-xs'>
                {customer.email}
              </span>
            </div>
            <Button variant='ghost' size='sm' onClick={showAllOrders}>
              All orders
            </Button>
          </div>
          <p className='text-muted-foreground flex items-start gap-2 text-[13px]'>
            <MapPinIcon className='mt-0.5 size-4 shrink-0' />
            {customer.address}, {customer.town}
          </p>
        </section>
      </div>
    </>
  );
}
