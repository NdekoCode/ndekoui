'use client';

import { useId, useState } from 'react';

import { MinusIcon, PlusIcon } from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import { Checkbox } from '@/registry/ndeko/ui/checkbox';
import { Label } from '@/registry/ndeko/ui/label';
import { MorphButton } from '@/registry/ndeko/ui/morph-button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/registry/ndeko/ui/select';

import { Confirm } from './_parts/confirm';
import { moneyOfCents } from './_parts/money';
import { Outcome, Panel, morphStateOf, useWork } from './_parts/panel';

const REFUND_MS = 1300;

const SHIPPING_CENTS = 650;

type Item = {
  name: string;
  cents: number;
  bought: number;
};

const ITEMS: readonly Item[] = [
  { name: 'Linen notebook', cents: 1_800, bought: 3 },
  { name: 'Brass ruler', cents: 2_450, bought: 1 },
  { name: 'Pencil set', cents: 990, bought: 2 },
];

const REASONS = [
  { value: 'damaged', label: 'Arrived damaged' },
  { value: 'wrong', label: 'Wrong item sent' },
  { value: 'late', label: 'Arrived too late' },
  { value: 'changed', label: 'Changed their mind' },
];

type Counts = Record<string, number>;

const NO_COUNTS: Counts = {};

function refundOf(counts: Counts, hasShipping: boolean) {
  let refund = 0;
  for (const item of ITEMS) {
    const count = counts[item.name] ?? 0;
    refund += item.cents * count;
  }
  if (hasShipping) {
    return refund + SHIPPING_CENTS;
  }
  return refund;
}

const EVERYTHING: Counts = Object.fromEntries(
  ITEMS.map((item) => [item.name, item.bought])
);

const PAID = refundOf(EVERYTHING, true);

function actionOf(amount: number, reason: string | null) {
  if (amount === 0) {
    return 'Choose what to refund';
  }
  if (reason === null) {
    return 'Choose a reason';
  }
  return `Refund ${moneyOfCents(amount)}`;
}

type ItemRowProps = {
  item: Item;
  count: number;
  disabled: boolean;
  onChange: (count: number) => void;
};

function ItemRow({ item, count, disabled, onChange }: ItemRowProps) {
  return (
    <li className='flex items-center gap-3'>
      <div className='flex min-w-0 flex-1 flex-col'>
        <span className='truncate text-[13px] font-medium'>{item.name}</span>
        <span className='text-muted-foreground text-xs tabular-nums'>
          {item.bought} bought, {moneyOfCents(item.cents)} each
        </span>
      </div>
      <div className='flex items-center gap-2'>
        <Button
          type='button'
          variant='outline'
          size='icon-sm'
          className='rounded-md'
          aria-label={`One ${item.name} less`}
          disabled={disabled || count === 0}
          onClick={() => onChange(count - 1)}
        >
          <MinusIcon className='size-3.5' />
        </Button>
        <span
          aria-live='polite'
          className='w-4 text-center text-[13px] tabular-nums'
        >
          {count}
        </span>
        <Button
          type='button'
          variant='outline'
          size='icon-sm'
          className='rounded-md'
          aria-label={`One ${item.name} more`}
          disabled={disabled || count === item.bought}
          onClick={() => onChange(count + 1)}
        >
          <PlusIcon className='size-3.5' />
        </Button>
      </div>
    </li>
  );
}

export default function Payment07() {
  const checkId = useId();
  const [counts, setCounts] = useState(NO_COUNTS);
  const [hasShipping, setHasShipping] = useState(false);
  const [reason, setReason] = useState<string | null>(null);
  const [isAsking, setIsAsking] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const refunding = useWork(REFUND_MS, () => setIsDone(true));
  const amount = refundOf(counts, hasShipping);
  const amountWords = moneyOfCents(amount);
  const isBlocked = amount === 0 || reason === null;

  function restart() {
    setCounts(NO_COUNTS);
    setHasShipping(false);
    setReason(null);
    setIsDone(false);
  }

  if (isDone) {
    return (
      <Panel title='Refund order 3318'>
        <Outcome
          tone='success'
          title={`${amountWords} refunded`}
          text='It reaches the customer in 3 to 5 days. They got a message about it.'
        >
          <Button type='button' variant='outline' onClick={restart}>
            Refund something else
          </Button>
        </Outcome>
      </Panel>
    );
  }

  return (
    <Panel
      title='Refund order 3318'
      hint={`${moneyOfCents(PAID)} paid by Mara Oduya`}
    >
      <ul className='flex flex-col gap-3'>
        {ITEMS.map((item) => (
          <ItemRow
            key={item.name}
            item={item}
            count={counts[item.name] ?? 0}
            disabled={refunding.isWorking}
            onChange={(count) => setCounts({ ...counts, [item.name]: count })}
          />
        ))}
      </ul>
      <div className='flex items-center gap-2.5'>
        <Checkbox
          id={checkId}
          checked={hasShipping}
          disabled={refunding.isWorking}
          onCheckedChange={setHasShipping}
        />
        <Label htmlFor={checkId} className='flex-1 font-normal'>
          Refund the shipping too
        </Label>
        <span className='text-[13px] tabular-nums'>
          {moneyOfCents(SHIPPING_CENTS)}
        </span>
      </div>
      <Select
        items={REASONS}
        value={reason}
        disabled={refunding.isWorking}
        onValueChange={(next) => setReason(next)}
      >
        <SelectTrigger aria-label='Reason' className='w-full'>
          <SelectValue placeholder='Reason for the refund' />
        </SelectTrigger>
        <SelectContent>
          {REASONS.map(({ value, label }) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <MorphButton
        type='button'
        state={morphStateOf(refunding.isWorking)}
        labels={{
          idle: actionOf(amount, reason),
          busy: 'Refunding',
          done: 'Refunded',
        }}
        size='lg'
        className='w-full'
        disabled={isBlocked}
        onClick={() => setIsAsking(true)}
      />
      <Confirm
        isOpen={isAsking}
        title='Send this refund?'
        text={`${amountWords} goes back to the card ending in 4242. A refund cannot be cancelled.`}
        action='Send the refund'
        onClose={() => setIsAsking(false)}
        onConfirm={refunding.start}
      />
    </Panel>
  );
}
