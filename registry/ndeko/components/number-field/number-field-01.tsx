'use client';

import { useState } from 'react';

import { PlusIcon, ReceiptIcon, XIcon } from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import { EmptyState } from '@/registry/ndeko/ui/empty-state';
import { Input } from '@/registry/ndeko/ui/input';
import {
  NumberField,
  type NumberFormatOptions,
} from '@/registry/ndeko/ui/number-field';

type Line = {
  id: number;
  label: string;
  hours: number;
  rate: number;
};

const CARD =
  'bg-background hairline-ring ring-border w-full min-w-0 max-w-2xl rounded-2xl p-1';

const SHEET =
  'bg-card hairline-ring ring-border flex flex-col gap-4 rounded-xl p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const LINE =
  'grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-end gap-2 sm:grid-cols-[1fr_7.5rem_8.5rem_5.5rem_auto]';

const TAX = 0.2;

const PRICE_FORMAT: NumberFormatOptions = {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
};

const FIRST_LINES: Line[] = [
  { id: 1, label: 'Survey of the roof', hours: 3.5, rate: 80 },
  { id: 2, label: 'Gutter repair', hours: 6, rate: 65 },
];

function withOneMore(lines: Line[]): Line[] {
  const ids = lines.map((line) => line.id);
  const highest = Math.max(0, ...ids);
  return [...lines, { id: highest + 1, label: '', hours: 1, rate: 65 }];
}

function moneyOf(amount: number) {
  return `$${amount.toFixed(2)}`;
}

function subtotalOf(lines: Line[]) {
  let total = 0;
  for (const line of lines) {
    total += line.hours * line.rate;
  }
  return total;
}

export default function NumberField01() {
  const [lines, setLines] = useState(FIRST_LINES);
  const subtotal = subtotalOf(lines);
  const tax = subtotal * TAX;
  const isEmpty = lines.length === 0;

  const edit = (id: number, change: Partial<Line>) => {
    setLines((current) =>
      current.map((line) => {
        if (line.id !== id) {
          return line;
        }
        return { ...line, ...change };
      })
    );
  };

  const remove = (id: number) => {
    setLines((current) => current.filter((line) => line.id !== id));
  };

  return (
    <section aria-label='Quote' className={CARD}>
      <div className={SHEET}>
        <h3 className='text-sm font-medium'>Quote for 12 Harrow Lane</h3>
        {isEmpty && (
          <EmptyState
            title='This quote has no line'
            description='Add the first task to see a total.'
            icon={<ReceiptIcon />}
          />
        )}
        {lines.map((line) => (
          <div key={line.id} className={LINE}>
            <Input
              className='max-sm:col-span-2'
              aria-label='Task'
              placeholder='Name the task'
              value={line.label}
              onValueChange={(label) => edit(line.id, { label })}
            />
            <NumberField
              label='Hours'
              value={line.hours}
              min={0}
              max={200}
              step={0.5}
              onValueChange={(next) => edit(line.id, { hours: next ?? 0 })}
            />
            <NumberField
              label='Rate'
              value={line.rate}
              min={0}
              max={500}
              step={5}
              format={PRICE_FORMAT}
              onValueChange={(next) => edit(line.id, { rate: next ?? 0 })}
            />
            <p className='flex h-8 items-center text-[13px] tabular-nums sm:justify-end'>
              {moneyOf(line.hours * line.rate)}
            </p>
            <Button
              variant='ghost'
              size='icon'
              className='justify-self-end'
              aria-label={`Remove the line ${line.label}`}
              onClick={() => remove(line.id)}
            >
              <XIcon />
            </Button>
          </div>
        ))}
        <Button
          variant='outline'
          className='w-fit'
          onClick={() => setLines(withOneMore)}
        >
          <PlusIcon />
          Add a line
        </Button>
      </div>
      <dl className='ms-auto grid w-full max-w-60 min-w-0 grid-cols-2 gap-y-1 px-4 py-3 text-[13px] tabular-nums'>
        <dt className='text-muted-foreground'>Subtotal</dt>
        <dd className='text-right'>{moneyOf(subtotal)}</dd>
        <dt className='text-muted-foreground'>Tax, 20%</dt>
        <dd className='text-right'>{moneyOf(tax)}</dd>
        <dt className='font-medium'>Total</dt>
        <dd aria-live='polite' className='text-right font-medium'>
          {moneyOf(subtotal + tax)}
        </dd>
      </dl>
    </section>
  );
}
