'use client';

import { useId, useState } from 'react';

import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { Input } from '@/registry/ndeko/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/registry/ndeko/ui/popover';

const HINTS = [
  {
    title: 'Quantities take sums',
    text: 'Write 12+6 and leave the field. It becomes 18.',
  },
  {
    title: 'Days without a van',
    text: 'Greyed days have no delivery. The customer can still come to the shop.',
  },
  {
    title: 'Prices follow the plan',
    text: 'Weekly customers pay five percent less. You can change it for one order.',
  },
];

const EVERY_HINT = HINTS.map((_, index) => index);

const NO_HINT: number[] = [];

const DAYS = [
  { name: 'Mon', hasVan: false },
  { name: 'Tue', hasVan: true },
  { name: 'Wed', hasVan: true },
  { name: 'Thu', hasVan: false },
  { name: 'Fri', hasVan: true },
];

const LOAF_CENTS = 608;

const HIGHEST_QUANTITY = 9999;

const DIGITS = /^\d+$/;

const CARD =
  'bg-card hairline-ring ring-border flex w-full min-w-0 max-w-sm flex-col gap-5 rounded-xl p-5 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const DOT =
  'group/dot focus-visible:ring-ring/50 flex size-6 cursor-pointer items-center justify-center rounded-full outline-none transition-[opacity,scale] duration-200 focus-visible:ring-[3px] starting:scale-50 starting:opacity-0 motion-reduce:transition-opacity';

const DOT_FACE =
  'bg-primary ring-primary/25 group-hover/dot:ring-primary/40 group-data-popup-open/dot:scale-75 block size-2 rounded-full ring-4 transition-[box-shadow,scale] duration-200 motion-reduce:transition-none';

const DAY =
  'hairline-ring ring-border focus-visible:ring-ring/50 aria-pressed:bg-primary aria-pressed:text-primary-foreground not-aria-pressed:hover:bg-foreground/5 flex h-9 cursor-pointer items-center justify-center rounded-md text-[13px] outline-none transition-colors duration-150 focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-40';

function sumOf(text: string) {
  const parts = text.split('+').map((part) => part.trim());
  const areNumbers = parts.every((part) => DIGITS.test(part));
  if (!areNumbers) {
    return null;
  }
  let sum = 0;
  for (const part of parts) {
    sum += Number(part);
  }
  if (sum > HIGHEST_QUANTITY) {
    return null;
  }
  return sum;
}

function priceTextOf(count: number | null) {
  if (count === null) {
    return 'Check the quantity';
  }
  const price = (count * LOAF_CENTS) / 100;
  return `$${price.toFixed(2)}`;
}

function leftTextOf(left: number) {
  if (left === 0) {
    return 'Every hint has been read';
  }
  return `${countOf(left, 'hint')} on this page`;
}

type HintDotProps = { index: number; onUnderstand: () => void };

function HintDot({ index, onUnderstand }: HintDotProps) {
  const { title, text } = HINTS[index];

  return (
    <Popover>
      <PopoverTrigger className={DOT} aria-label={`Hint: ${title}`}>
        <span className={DOT_FACE} />
      </PopoverTrigger>
      <PopoverContent side='top' className='flex w-64 flex-col gap-3 p-3'>
        <div className='flex flex-col gap-1'>
          <p className='text-[13px] font-medium'>{title}</p>
          <p className='text-muted-foreground text-xs text-pretty'>{text}</p>
        </div>
        <Button size='sm' className='w-fit' onClick={onUnderstand}>
          Understood
        </Button>
      </PopoverContent>
    </Popover>
  );
}

export default function Tour03() {
  const fieldId = useId();
  const [seen, setSeen] = useState(NO_HINT);
  const [quantity, setQuantity] = useState('12');
  const [day, setDay] = useState(1);
  const sum = sumOf(quantity);
  const left = HINTS.length - seen.length;

  function settleQuantity() {
    if (sum !== null) {
      setQuantity(String(sum));
    }
  }

  function hintAt(index: number) {
    if (seen.includes(index)) {
      return null;
    }
    return (
      <HintDot index={index} onUnderstand={() => setSeen([...seen, index])} />
    );
  }

  return (
    <div className='flex w-full max-w-sm flex-col gap-3'>
      <section aria-label='New order' className={CARD}>
        <div className='flex flex-col gap-1.5'>
          <div className='flex h-6 items-center gap-1'>
            <label htmlFor={fieldId} className='text-[13px] font-medium'>
              Rye loaves
            </label>
            {hintAt(0)}
          </div>
          <Input
            id={fieldId}
            inputMode='numeric'
            autoComplete='off'
            aria-invalid={sum === null}
            className='tabular-nums'
            value={quantity}
            onValueChange={setQuantity}
            onBlur={settleQuantity}
          />
        </div>
        <div className='flex flex-col gap-1.5'>
          <div className='flex h-6 items-center gap-1'>
            <span className='text-[13px] font-medium'>Day</span>
            {hintAt(1)}
          </div>
          <div
            role='group'
            aria-label='Day'
            className='grid grid-cols-5 gap-1.5'
          >
            {DAYS.map(({ name, hasVan }, index) => (
              <button
                key={name}
                type='button'
                aria-pressed={index === day}
                disabled={!hasVan}
                className={DAY}
                onClick={() => setDay(index)}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
        <div className='hairline-t border-border flex items-center justify-between pt-4'>
          <div className='flex h-6 items-center gap-1'>
            <span className='text-[13px] font-medium'>Total</span>
            {hintAt(2)}
          </div>
          <span
            className='text-base font-semibold tabular-nums'
            aria-live='polite'
          >
            {priceTextOf(sum)}
          </span>
        </div>
      </section>
      <div className='flex min-h-7 items-center justify-between gap-2'>
        <p role='status' className='text-muted-foreground text-xs'>
          {leftTextOf(left)}
        </p>
        {left === 0 ? (
          <Button variant='ghost' size='sm' onClick={() => setSeen(NO_HINT)}>
            Show them again
          </Button>
        ) : (
          <Button variant='ghost' size='sm' onClick={() => setSeen(EVERY_HINT)}>
            Hide the hints
          </Button>
        )}
      </div>
    </div>
  );
}
