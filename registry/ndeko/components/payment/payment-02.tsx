'use client';

import { useState } from 'react';

import {
  CircleCheckIcon,
  CircleDashedIcon,
  CircleXIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';

import {
  CARD_BRANDS,
  CardMark,
  cardOf,
  expiryAfter,
  expiryErrorOf,
  numberAfter,
  numberErrorOf,
  type CardBrand,
} from './_parts/card';
import { Panel } from './_parts/panel';

const ACCEPTED: readonly CardBrand[] = [
  CARD_BRANDS.visa,
  CARD_BRANDS.mastercard,
  CARD_BRANDS.americanExpress,
];

type Check = 'waiting' | 'passed' | 'failed';

type CheckLine = {
  state: Check;
  text: string;
};

const EXAMPLES = [
  { label: 'Good card', number: '4242 4242 4242 4242', expiry: '11 / 31' },
  { label: 'Typing mistake', number: '4242 4242 4242 4241', expiry: '11 / 31' },
  { label: 'Expired card', number: '5555 5555 5555 4444', expiry: '03 / 21' },
];

const LINE =
  'flex items-center gap-2 text-[13px] transition-colors duration-150 [&>svg]:size-4 [&>svg]:shrink-0';

const CHECK_INK: Record<Check, string> = {
  waiting: 'text-muted-foreground',
  passed: 'text-success-foreground',
  failed: 'text-destructive-ink',
};

const CHECK_ICON: Record<Check, React.ReactNode> = {
  waiting: <CircleDashedIcon />,
  passed: <CircleCheckIcon />,
  failed: <CircleXIcon />,
};

function brandLineOf(number: string): CheckLine {
  if (number === '') {
    return { state: 'waiting', text: 'Card brand' };
  }
  const card = cardOf(number);
  const isAccepted = card !== null && ACCEPTED.includes(card);
  if (!isAccepted) {
    return { state: 'failed', text: 'This brand is not accepted here' };
  }
  return { state: 'passed', text: `${card.name} is accepted` };
}

function numberLineOf(number: string): CheckLine {
  if (number === '') {
    return { state: 'waiting', text: 'Number without a typing mistake' };
  }
  const error = numberErrorOf(number);
  if (error) {
    return { state: 'failed', text: error };
  }
  return { state: 'passed', text: 'The number is complete' };
}

function expiryLineOf(expiry: string): CheckLine {
  if (expiry === '') {
    return { state: 'waiting', text: 'Date in the future' };
  }
  const error = expiryErrorOf(expiry);
  if (error) {
    return { state: 'failed', text: error };
  }
  return { state: 'passed', text: 'The card is still valid' };
}

function brandClassOf(card: CardBrand | null, brand: CardBrand) {
  const isOther = card !== null && card !== brand;
  if (isOther) {
    return 'opacity-25 grayscale transition-opacity duration-200';
  }
  return 'transition-opacity duration-200';
}

export default function Payment02() {
  const [number, setNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const card = cardOf(number);
  const lines = [
    { id: 'brand', ...brandLineOf(number) },
    { id: 'number', ...numberLineOf(number) },
    { id: 'expiry', ...expiryLineOf(expiry) },
  ];

  return (
    <Panel
      title='Card check'
      hint='Each rule is checked while you type.'
      action={
        <div className='flex gap-1.5'>
          {ACCEPTED.map((brand) => (
            <CardMark
              key={brand.name}
              card={brand}
              className={brandClassOf(card, brand)}
            />
          ))}
        </div>
      }
    >
      <div className='grid grid-cols-[1fr_6rem] gap-3 sm:grid-cols-[1fr_7rem]'>
        <Field className='gap-1.5'>
          <FieldLabel>Card number</FieldLabel>
          <Input
            inputMode='numeric'
            autoComplete='off'
            placeholder='1234 1234 1234 1234'
            className='tabular-nums'
            value={number}
            onValueChange={(typed) => setNumber(numberAfter(typed))}
          />
        </Field>
        <Field className='gap-1.5'>
          <FieldLabel>Expiry</FieldLabel>
          <Input
            inputMode='numeric'
            autoComplete='off'
            placeholder='MM / YY'
            className='tabular-nums'
            value={expiry}
            onValueChange={(typed) => setExpiry(expiryAfter(typed, expiry))}
          />
        </Field>
      </div>
      <ul
        aria-live='polite'
        className='bg-foreground/[0.03] flex flex-col gap-2.5 rounded-lg p-3'
      >
        {lines.map((line) => (
          <li key={line.id} className={cn(LINE, CHECK_INK[line.state])}>
            {CHECK_ICON[line.state]}
            {line.text}
          </li>
        ))}
      </ul>
      <div className='flex flex-wrap items-center gap-1.5'>
        <span className='text-muted-foreground me-1 text-xs'>Try</span>
        {EXAMPLES.map((example) => (
          <Button
            key={example.label}
            type='button'
            variant='outline'
            size='sm'
            className='rounded-md'
            onClick={() => {
              setNumber(example.number);
              setExpiry(example.expiry);
            }}
          >
            {example.label}
          </Button>
        ))}
      </div>
    </Panel>
  );
}
