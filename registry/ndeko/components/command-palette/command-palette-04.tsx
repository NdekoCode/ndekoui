'use client';

import { Command } from 'cmdk';
import { useState } from 'react';

import { countOf } from '@/registry/ndeko/lib/words';
import { Badge } from '@/registry/ndeko/ui/badge';
import {
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/registry/ndeko/ui/command';
import { Kbd } from '@/registry/ndeko/ui/kbd';

import { FOOT, HINT, INNER, PALETTE } from './_parts/looks';

type Product = {
  name: string;
  kind: string;
  price: string;
  left: number;
  note: string;
  week: readonly number[];
};

const PRODUCTS: readonly Product[] = [
  {
    name: 'Rye loaf',
    kind: 'Bread',
    price: '$6.40',
    left: 14,
    note: 'Dark, dense, keeps for five days. Sliced on request.',
    week: [30, 42, 38, 51, 60, 72, 20],
  },
  {
    name: 'Spelt loaf',
    kind: 'Bread',
    price: '$7.20',
    left: 3,
    note: 'Lighter than the rye, with toasted seeds on the crust.',
    week: [22, 18, 25, 24, 31, 40, 12],
  },
  {
    name: 'Poppy roll',
    kind: 'Rolls',
    price: '$1.10',
    left: 48,
    note: 'Baked twice a day, at six and at noon.',
    week: [80, 76, 92, 88, 97, 99, 54],
  },
  {
    name: 'Barley roll',
    kind: 'Rolls',
    price: '$1.30',
    left: 0,
    note: 'Sold out for today. The next batch leaves the oven at noon.',
    week: [40, 44, 39, 52, 58, 61, 30],
  },
  {
    name: 'Plum cake',
    kind: 'Cakes',
    price: '$24.00',
    left: 2,
    note: 'Whole or by the slice, with late plums from Pinecrest.',
    week: [4, 6, 5, 8, 12, 16, 10],
  },
  {
    name: 'Honey cake',
    kind: 'Cakes',
    price: '$21.00',
    left: 5,
    note: 'Six thin layers, best on the second day.',
    week: [3, 3, 4, 7, 9, 14, 8],
  },
  {
    name: 'Almond biscuit',
    kind: 'Biscuits',
    price: '$0.90',
    left: 120,
    note: 'Dry and crisp, sold by weight in paper bags.',
    week: [50, 61, 55, 49, 70, 82, 41],
  },
];

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const PREVIEW =
  'hairline-t border-border flex flex-col gap-3 p-4 transition-opacity duration-150 starting:opacity-0 sm:hairline-l sm:w-64 sm:shrink-0 sm:border-t-0';

const BAR = 'bg-primary/70 block w-full rounded-t-xs';

function barHeightOf({ week }: Product, day: number) {
  const highest = Math.max(...week);
  const share = (week[day] * 100) / highest;
  return `${Math.floor(share)}%`;
}

function stockTextOf(left: number) {
  if (left === 0) {
    return 'Sold out';
  }
  return `${left} left`;
}

function stockVariantOf(left: number) {
  if (left === 0) {
    return 'destructive';
  }
  if (left <= 3) {
    return 'warning';
  }
  return 'success';
}

function basketTextOf(basket: readonly string[]) {
  const last = basket.at(-1);
  if (!last) {
    return 'The basket is empty';
  }
  return `${last} added, ${countOf(basket.length, 'item')} in the basket`;
}

function Preview({ product }: { product: Product }) {
  return (
    <aside aria-label='Preview' className={PREVIEW}>
      <div className='flex items-start justify-between gap-2'>
        <div className='flex flex-col'>
          <h3 className='text-sm font-medium'>{product.name}</h3>
          <p className='text-muted-foreground text-xs tabular-nums'>
            {product.price}
          </p>
        </div>
        <Badge variant={stockVariantOf(product.left)}>
          {stockTextOf(product.left)}
        </Badge>
      </div>
      <p className='text-muted-foreground text-[13px] text-pretty'>
        {product.note}
      </p>
      <div className='mt-auto flex flex-col gap-1.5'>
        <p className='text-xs font-medium'>Sold last week</p>
        <div className='flex h-16 items-end gap-1'>
          {DAYS.map((day, index) => (
            <div
              key={day}
              className='flex h-full flex-1 items-end'
              role='img'
              aria-label={`${day}: ${product.week[index]}`}
            >
              <span
                className={BAR}
                style={{ height: barHeightOf(product, index) }}
              />
            </div>
          ))}
        </div>
        <div
          aria-hidden='true'
          className='text-muted-foreground flex gap-1 text-[10px]'
        >
          {DAYS.map((day) => (
            <span key={day} className='flex-1 text-center'>
              {day}
            </span>
          ))}
        </div>
      </div>
    </aside>
  );
}

export default function CommandPalette04() {
  const [lit, setLit] = useState('');
  const [basket, setBasket] = useState<readonly string[]>([]);
  const litProduct = PRODUCTS.find(({ name }) => name === lit) ?? PRODUCTS[0];

  return (
    <section aria-label='Products' className='w-full max-w-2xl'>
      <div className={PALETTE}>
        <Command
          label='Find a product'
          className={INNER}
          value={lit}
          onValueChange={setLit}
        >
          <CommandInput
            placeholder='Find a product'
            aria-label='Find a product'
          />
          <div className='flex flex-col sm:h-80 sm:flex-row'>
            <CommandList className='max-h-52 min-w-0 flex-1 sm:max-h-none'>
              <CommandEmpty>No product has that name</CommandEmpty>
              {PRODUCTS.map(({ name, kind, left }) => (
                <CommandItem
                  key={name}
                  value={name}
                  disabled={left === 0}
                  onSelect={() => setBasket([...basket, name])}
                >
                  <span className='flex-1 truncate'>{name}</span>
                  <span className='text-muted-foreground text-xs'>{kind}</span>
                </CommandItem>
              ))}
            </CommandList>
            <Preview key={litProduct.name} product={litProduct} />
          </div>
          <div className={FOOT}>
            <p role='status' className='min-w-0 flex-1 truncate'>
              {basketTextOf(basket)}
            </p>
            <span className={HINT}>
              <Kbd>Enter</Kbd>
              add to the basket
            </span>
          </div>
        </Command>
      </div>
    </section>
  );
}
