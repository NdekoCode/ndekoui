'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { ArrowRightIcon } from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import { NumberField } from '@/registry/ndeko/ui/number-field';

type Stock = {
  depot: number;
  shop: number;
};

type StockSideProps = {
  name: string;
  now: number;
  next: number;
  limit: number;
};

const CARD =
  'bg-card hairline-ring ring-border flex w-full min-w-0 max-w-md flex-col gap-4 rounded-xl p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const SIDE = 'bg-foreground/[0.03] min-w-0 flex-1 rounded-lg p-3';

const FILL =
  'bg-primary block h-full w-full origin-left rounded-full transition-transform duration-200 ease-(--ease-out-strong) motion-reduce:transition-none';

const FIRST_STOCK: Stock = { depot: 140, shop: 22 };

const SHOP_LIMIT = 80;

const PACK = 6;

const FIRST_COUNT = 24;

function problemOf(stock: Stock, count: number) {
  const room = Math.max(SHOP_LIMIT - stock.shop, 0);
  if (count > stock.depot) {
    return `The depot only has ${stock.depot} jars.`;
  }
  if (count > room) {
    return `The shop shelf has room for ${room} more.`;
  }
  return undefined;
}

function packsTextOf(count: number) {
  const packs = Math.floor(count / PACK);
  if (packs === 0) {
    return 'Sent in packs of 6.';
  }
  if (packs === 1) {
    return '1 pack of 6.';
  }
  return `${packs} packs of 6.`;
}

function stockAfter(stock: Stock, count: number): Stock {
  return { depot: stock.depot - count, shop: stock.shop + count };
}

function nextStockOf(stock: Stock, count: number, isImpossible: boolean) {
  if (isImpossible) {
    return stock;
  }
  return stockAfter(stock, count);
}

function fillStyleOf(count: number, limit: number) {
  const share = Math.min(count / limit, 1);
  return { transform: `scaleX(${share})` };
}

function StockSide({ name, now, next, limit }: StockSideProps) {
  return (
    <div className={SIDE}>
      <p className='text-muted-foreground truncate text-xs'>{name}</p>
      <p className='text-lg font-semibold tabular-nums'>{next}</p>
      <div className='bg-foreground/[0.08] my-1.5 h-1 overflow-hidden rounded-full'>
        <span className={FILL} style={fillStyleOf(next, limit)} />
      </div>
      <p className='text-muted-foreground text-xs tabular-nums'>
        {`Now ${now} of ${limit}`}
      </p>
    </div>
  );
}

export default function NumberField04() {
  const [stock, setStock] = useState(FIRST_STOCK);
  const [wanted, setWanted] = useState(FIRST_COUNT);
  const count = Math.max(Math.floor(wanted), 0);
  const problem = problemOf(stock, count);
  const hasProblem = problem !== undefined;
  const isBlocked = hasProblem || count === 0;
  const next = nextStockOf(stock, count, hasProblem);

  const send = () => {
    setStock(stockAfter(stock, count));
    setWanted(0);
    toast.success(`${count} jars on the way to the shop`, {
      action: { label: 'Bring them back', onClick: () => setStock(stock) },
    });
  };

  return (
    <section aria-label='Move stock' className={CARD}>
      <h3 className='text-sm font-medium'>Move plum jam to the shop</h3>
      <div className='flex items-center gap-2'>
        <StockSide
          name='Depot'
          now={stock.depot}
          next={next.depot}
          limit={FIRST_STOCK.depot}
        />
        <ArrowRightIcon className='text-muted-foreground size-4 shrink-0' />
        <StockSide
          name='Shop on Quay 2'
          now={stock.shop}
          next={next.shop}
          limit={SHOP_LIMIT}
        />
      </div>
      <NumberField
        label='Jars to move'
        description={packsTextOf(count)}
        error={problem}
        value={wanted}
        min={0}
        step={PACK}
        onValueChange={(value) => setWanted(value ?? 0)}
      />
      <Button disabled={isBlocked} onClick={send}>
        {`Move ${count} jars`}
      </Button>
    </section>
  );
}
