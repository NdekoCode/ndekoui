'use client';

import { useId } from 'react';

import { MinusIcon, PlusIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { Label } from '@/registry/ndeko/ui/label';
import { Switch } from '@/registry/ndeko/ui/switch';

import { moneyOf } from './format';
import {
  productRowsOf,
  withAdjusted,
  withRestocked,
  type ProductRow,
  type ShopProps,
  type StockLevel,
} from './model';
import { EmptyList, LevelBadge, ProductTile, SearchField } from './parts';

const METER =
  'block h-full origin-left rounded-full transition-transform duration-300 ease-(--ease-out-strong) motion-reduce:transition-none rtl:origin-right';

const METER_LOOKS: Record<StockLevel, string> = {
  good: 'bg-success',
  low: 'bg-warning',
  out: 'bg-destructive',
};

function meterStyleOf(count: number, target: number) {
  const share = Math.min(count / target, 1);
  return { transform: `scaleX(${share.toFixed(3)})` };
}

type ProductItemProps = {
  row: ProductRow;
  onAdjust: (change: number) => void;
  onRestock: () => void;
};

function ProductItem({ row, onAdjust, onRestock }: ProductItemProps) {
  const { product, count, level, waiting } = row;
  const isFull = count >= product.target;

  return (
    <li className='hairline-b border-border grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-3 px-3 py-3 last:border-b-0 @3xl:grid-cols-[auto_minmax(0,1.4fr)_5rem_minmax(8rem,1fr)_auto_8rem]'>
      <ProductTile kind={product.kind} />
      <div className='flex min-w-0 flex-col'>
        <span className='truncate text-[13px] font-medium'>{product.name}</span>
        <span className='text-muted-foreground truncate text-xs'>
          {product.sku}, {product.shelf}
        </span>
      </div>
      <span className='text-end text-[13px] tabular-nums'>
        {moneyOf(product.price)}
      </span>
      <div className='col-span-3 flex flex-col gap-1.5 @3xl:col-span-1'>
        <div className='flex items-center justify-between gap-2'>
          <LevelBadge level={level} />
          {waiting > 0 && (
            <span className='text-muted-foreground truncate text-xs'>
              {waiting} in open orders
            </span>
          )}
        </div>
        <div
          aria-hidden='true'
          className='bg-foreground/10 h-1 overflow-hidden rounded-full'
        >
          <span
            className={cn(METER, METER_LOOKS[level])}
            style={meterStyleOf(count, product.target)}
          />
        </div>
      </div>
      <div className='col-span-2 flex items-center gap-1 @3xl:col-span-1'>
        <Button
          variant='ghost'
          size='icon-sm'
          aria-label={`Remove one ${product.name}`}
          disabled={count === 0}
          onClick={() => onAdjust(-1)}
        >
          <MinusIcon />
        </Button>
        <span className='w-8 text-center text-[13px] font-medium tabular-nums'>
          {count}
        </span>
        <Button
          variant='ghost'
          size='icon-sm'
          aria-label={`Add one ${product.name}`}
          onClick={() => onAdjust(1)}
        >
          <PlusIcon />
        </Button>
      </div>
      <div className='flex justify-end'>
        <Button
          variant='outline'
          size='sm'
          disabled={isFull}
          onClick={onRestock}
        >
          Restock to {product.target}
        </Button>
      </div>
    </li>
  );
}

export function ProductsPage({ shop, setShop }: ShopProps) {
  const lowOnlyId = useId();
  const rows = productRowsOf(shop);
  const isEmpty = rows.length === 0;

  function changeQuery(productQuery: string) {
    setShop((current) => ({ ...current, productQuery }));
  }

  function changeLowOnly(showsLowOnly: boolean) {
    setShop((current) => ({ ...current, showsLowOnly }));
  }

  function clearFilters() {
    setShop((current) => ({
      ...current,
      productQuery: '',
      showsLowOnly: false,
    }));
  }

  function adjust(id: string, change: number) {
    setShop((current) => withAdjusted(current, id, change));
  }

  function restock(id: string) {
    setShop((current) => withRestocked(current, id));
  }

  return (
    <div className='flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 @2xl:p-5'>
      <div className='flex flex-col gap-3 @2xl:flex-row @2xl:items-center @2xl:justify-between'>
        <SearchField
          label='Search products'
          value={shop.productQuery}
          onChange={changeQuery}
        />
        <div className='flex items-center gap-2'>
          <Switch
            id={lowOnlyId}
            checked={shop.showsLowOnly}
            onCheckedChange={changeLowOnly}
          />
          <Label htmlFor={lowOnlyId}>Low or out of stock only</Label>
        </div>
      </div>
      <div className='bg-card hairline-ring ring-border rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)]'>
        {isEmpty && (
          <EmptyList
            title='No product here'
            line='Nothing matches these filters, which can be good news for the stock.'
            action='Show all products'
            onAction={clearFilters}
          />
        )}
        {!isEmpty && (
          <ul>
            {rows.map((row) => (
              <ProductItem
                key={row.product.id}
                row={row}
                onAdjust={(change) => adjust(row.product.id, change)}
                onRestock={() => restock(row.product.id)}
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
