'use client';

import { useState } from 'react';

import {
  CoffeeIcon,
  MinusIcon,
  PlusIcon,
  ShoppingBagIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { AnimatedSize } from '@/registry/ndeko/ui/animated-size';
import { Button } from '@/registry/ndeko/ui/button';
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/registry/ndeko/ui/drawer';
import { DrawnCheck } from '@/registry/ndeko/ui/drawn-check';
import { EmptyState } from '@/registry/ndeko/ui/empty-state';
import { Segments } from '@/registry/ndeko/ui/segments';

const CARD =
  'bg-card hairline-ring ring-border flex w-full min-w-0 max-w-sm items-center gap-3 rounded-xl p-3 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const TILE =
  'bg-foreground/[0.06] text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-lg';

const LINE = 'flex justify-between gap-3 text-[13px] tabular-nums';

const FIRST_LINES = [
  {
    name: 'Flat white',
    detail: 'Oat milk',
    cents: 420,
    count: 2,
  },
  {
    name: 'Cardamom bun',
    detail: 'Warm',
    cents: 380,
    count: 1,
  },
  {
    name: 'Sparkling water',
    detail: '33 cl',
    cents: 250,
    count: 1,
  },
];

type Line = (typeof FIRST_LINES)[number];

const TIPS = [
  { value: '0', label: 'No tip' },
  { value: '5', label: '5%' },
  { value: '10', label: '10%' },
  { value: '15', label: '15%' },
];

function priceOf(cents: number) {
  const price = cents / 100;
  return `$${price.toFixed(2)}`;
}

function subtotalOf(lines: readonly Line[]) {
  let subtotal = 0;
  for (const line of lines) {
    subtotal += line.cents * line.count;
  }
  return subtotal;
}

function tipOf(subtotal: number, tip: string) {
  return Math.round((subtotal * Number(tip)) / 100);
}

function countTextOf(lines: readonly Line[]) {
  let count = 0;
  for (const line of lines) {
    count += line.count;
  }
  return countOf(count, 'item');
}

function recountedOf(lines: readonly Line[], name: string, change: number) {
  const recounted = lines.map((line) => {
    if (line.name !== name) {
      return line;
    }
    return { ...line, count: line.count + change };
  });
  return recounted.filter((line) => line.count > 0);
}

type LineRowProps = {
  line: Line;
  onRecount: (change: number) => void;
};

function LineRow({ line, onRecount }: LineRowProps) {
  return (
    <li className='flex items-center gap-3'>
      <div className='min-w-0 flex-1'>
        <p className='truncate text-[13px] font-medium'>{line.name}</p>
        <p className='text-muted-foreground truncate text-xs'>{line.detail}</p>
      </div>
      <div className='flex items-center gap-1'>
        <Button
          variant='outline'
          size='icon-sm'
          aria-label={`One less ${line.name}`}
          onClick={() => onRecount(-1)}
        >
          <MinusIcon />
        </Button>
        <span className='w-6 text-center text-[13px] tabular-nums'>
          {line.count}
        </span>
        <Button
          variant='outline'
          size='icon-sm'
          aria-label={`One more ${line.name}`}
          onClick={() => onRecount(1)}
        >
          <PlusIcon />
        </Button>
      </div>
      <span className='w-14 text-right text-[13px] tabular-nums'>
        {priceOf(line.cents * line.count)}
      </span>
    </li>
  );
}

export default function Drawer01() {
  const [lines, setLines] = useState(FIRST_LINES);
  const [tip, setTip] = useState('10');
  const [isPaid, setIsPaid] = useState(false);
  const subtotal = subtotalOf(lines);
  const tipAmount = tipOf(subtotal, tip);
  const total = subtotal + tipAmount;
  const isEmpty = !isPaid && lines.length === 0;
  const isOrdering = !isPaid && !isEmpty;

  function restart() {
    setLines(FIRST_LINES);
    setIsPaid(false);
  }

  return (
    <div className={CARD}>
      <span className={TILE}>
        <CoffeeIcon className='size-5' />
      </span>
      <div className='min-w-0 flex-1'>
        <p className='truncate text-sm font-medium'>Order at table 7</p>
        <p className='text-muted-foreground text-xs tabular-nums'>
          {`${countTextOf(lines)}, ${priceOf(total)}`}
        </p>
      </div>
      <Drawer>
        <DrawerTrigger render={<Button />}>Review order</DrawerTrigger>
        <DrawerContent className='max-w-md'>
          <AnimatedSize>
            {isPaid && (
              <div className='flex flex-col items-center gap-3 px-5 pt-4 pb-6 text-center'>
                <DrawnCheck tone='success' className='size-10' />
                <DrawerTitle>{`Paid ${priceOf(total)}`}</DrawerTitle>
                <DrawerDescription>
                  The counter has your order. It comes to table 7 in about eight
                  minutes.
                </DrawerDescription>
                <Button variant='outline' onClick={restart}>
                  Order again
                </Button>
              </div>
            )}
            {isEmpty && (
              <div className='px-5 pb-6'>
                <DrawerTitle className='sr-only'>Your order</DrawerTitle>
                <EmptyState
                  title='Nothing left to pay'
                  description='Every item was taken out of this order.'
                  icon={<ShoppingBagIcon />}
                >
                  <Button variant='outline' onClick={restart}>
                    Bring the items back
                  </Button>
                </EmptyState>
              </div>
            )}
            {isOrdering && (
              <>
                <DrawerHeader>
                  <DrawerTitle>Your order</DrawerTitle>
                  <DrawerDescription>
                    Change it here, then pay for the whole table.
                  </DrawerDescription>
                </DrawerHeader>
                <DrawerBody className='flex flex-col gap-4'>
                  <ul className='flex flex-col gap-3'>
                    {lines.map((line) => (
                      <LineRow
                        key={line.name}
                        line={line}
                        onRecount={(change) =>
                          setLines(recountedOf(lines, line.name, change))
                        }
                      />
                    ))}
                  </ul>
                  <Segments
                    label='Tip'
                    value={tip}
                    segments={TIPS}
                    onValueChange={setTip}
                  />
                  <div className='flex flex-col gap-1.5'>
                    <p className={cn(LINE, 'text-muted-foreground')}>
                      <span>Items</span>
                      <span>{priceOf(subtotal)}</span>
                    </p>
                    <p className={cn(LINE, 'text-muted-foreground')}>
                      <span>Tip</span>
                      <span>{priceOf(tipAmount)}</span>
                    </p>
                    <p className={cn(LINE, 'font-medium')}>
                      <span>Total</span>
                      <span aria-live='polite'>{priceOf(total)}</span>
                    </p>
                  </div>
                </DrawerBody>
                <DrawerFooter>
                  <Button
                    size='lg'
                    className='w-full'
                    onClick={() => setIsPaid(true)}
                  >
                    {`Pay ${priceOf(total)}`}
                  </Button>
                  <DrawerClose render={<Button variant='ghost' size='lg' />}>
                    Keep ordering
                  </DrawerClose>
                </DrawerFooter>
              </>
            )}
          </AnimatedSize>
        </DrawerContent>
      </Drawer>
    </div>
  );
}
