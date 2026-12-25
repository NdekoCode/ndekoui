'use client';

import { ErrorPresence } from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';

import type { Side } from './data';
import { PANEL_TITLE } from './looks';
import {
  changeKind,
  estimateOf,
  submit,
  submitLabelOf,
  takePart,
  ticketHintOf,
  type DeskProps,
  type OrderKind,
} from './model';

const PARTS = [25, 50, 75, 100];

const SIDES: Segment<Side>[] = [
  { value: 'buy', label: 'Buy' },
  { value: 'sell', label: 'Sell' },
];

const KINDS: Segment<OrderKind>[] = [
  { value: 'market', label: 'Market' },
  { value: 'limit', label: 'Limit' },
];

export function Ticket({ desk, act }: DeskProps) {
  const { sharesError, limitError } = desk;
  const isLimit = desk.kind === 'limit';

  function submitTicket(event: React.FormEvent) {
    event.preventDefault();
    act(submit);
  }

  function changeSide(side: Side) {
    act((current) => ({ ...current, side, sharesError: null }));
  }

  function changeShares(shares: string) {
    act((current) => ({ ...current, shares, sharesError: null }));
  }

  function changeLimit(limit: string) {
    act((current) => ({ ...current, limit, limitError: null }));
  }

  return (
    <>
      <h2 className={PANEL_TITLE}>Order ticket</h2>
      <form
        noValidate
        onSubmit={submitTicket}
        className='flex flex-col gap-3 px-3 pb-3'
      >
        <div className='grid grid-cols-2 gap-2'>
          <Segments
            label='Side'
            value={desk.side}
            segments={SIDES}
            onValueChange={changeSide}
            className='w-full'
            itemClassName='flex-1'
          />
          <Segments
            label='Order type'
            value={desk.kind}
            segments={KINDS}
            onValueChange={(kind) =>
              act((current) => changeKind(current, kind))
            }
            className='w-full'
            itemClassName='flex-1'
          />
        </div>
        <Field invalid={sharesError !== null} className='gap-0'>
          <FieldLabel className='mb-1.5'>Shares</FieldLabel>
          <Input
            value={desk.shares}
            inputMode='numeric'
            autoComplete='off'
            className='tabular-nums'
            onValueChange={changeShares}
          />
          <ErrorPresence error={sharesError} />
        </Field>
        <div
          role='group'
          aria-label='Part of what you can trade'
          className='grid grid-cols-4 gap-1'
        >
          {PARTS.map((percent) => (
            <Button
              key={percent}
              variant='secondary'
              size='sm'
              onClick={() => act((current) => takePart(current, percent))}
            >
              {percent}%
            </Button>
          ))}
        </div>
        {isLimit && (
          <Field invalid={limitError !== null} className='gap-0'>
            <FieldLabel className='mb-1.5'>Limit price</FieldLabel>
            <Input
              value={desk.limit}
              inputMode='decimal'
              autoComplete='off'
              className='tabular-nums'
              onValueChange={changeLimit}
            />
            <ErrorPresence error={limitError} />
          </Field>
        )}
        <div className='flex flex-col gap-1 text-xs'>
          <p className='flex justify-between'>
            <span className='text-muted-foreground'>Estimated total</span>
            <span className='font-medium tabular-nums'>{estimateOf(desk)}</span>
          </p>
          <p className='text-muted-foreground tabular-nums'>
            {ticketHintOf(desk)}
          </p>
        </div>
        <Button type='submit' className='w-full'>
          {submitLabelOf(desk)}
        </Button>
      </form>
    </>
  );
}
