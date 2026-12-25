'use client';

import { useState } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { numberOf } from '@/registry/ndeko/ui/amount-input';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import { Checkbox } from '@/registry/ndeko/ui/checkbox';
import { Input } from '@/registry/ndeko/ui/input';
import { MorphButton } from '@/registry/ndeko/ui/morph-button';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';

import { centsOf, moneyOfCents, moneyTextOf } from './_parts/money';
import { Outcome, Panel, morphStateOf, useWork } from './_parts/panel';

const SEND_MS = 1100;

const TOTAL_CENTS = 18_640;

const YOU = 'You';

const PEOPLE = [YOU, 'Ines Varga', 'Tomas Lindqvist', 'Mara Oduya'];

const ROW = 'flex items-center gap-3 py-1.5';

type Mode = 'equal' | 'custom';

const MODES: readonly Segment<Mode>[] = [
  { value: 'equal', label: 'Equal parts' },
  { value: 'custom', label: 'Own amounts' },
];

type Amounts = Record<string, string>;

function equalShareOf(joined: readonly string[], name: string) {
  const place = joined.indexOf(name);
  if (place === -1) {
    return 0;
  }
  const base = Math.floor(TOTAL_CENTS / joined.length);
  const leftOver = TOTAL_CENTS % joined.length;
  if (place < leftOver) {
    return base + 1;
  }
  return base;
}

function equalAmountsOf(joined: readonly string[]) {
  const amounts: Amounts = {};
  for (const name of joined) {
    const value = equalShareOf(joined, name) / 100;
    amounts[name] = value.toFixed(2);
  }
  return amounts;
}

function leftWordsOf(left: number) {
  if (left === 0) {
    return 'Everything is covered.';
  }
  const amount = moneyOfCents(Math.abs(left));
  if (left > 0) {
    return `${amount} is still not covered.`;
  }
  return `That is ${amount} too much.`;
}

function leftInkOf(left: number) {
  if (left === 0) {
    return 'text-success-foreground';
  }
  return 'text-warning-foreground';
}

function askLabelOf(count: number) {
  if (count === 0) {
    return 'Choose who pays with you';
  }
  return `Ask ${countOf(count, 'person', 'people')}`;
}

export default function Payment04() {
  const [mode, setMode] = useState<Mode>('equal');
  const [joined, setJoined] = useState<readonly string[]>(PEOPLE.slice(0, 3));
  const [amounts, setAmounts] = useState<Amounts>({});
  const [isSent, setIsSent] = useState(false);
  const sending = useWork(SEND_MS, () => setIsSent(true));
  const isCustom = mode === 'custom';

  function shareOf(name: string) {
    const isIn = joined.includes(name);
    if (isIn && isCustom) {
      return centsOf(numberOf(amounts[name]));
    }
    return equalShareOf(joined, name);
  }

  let left = TOTAL_CENTS;
  for (const name of joined) {
    left -= shareOf(name);
  }
  const asked = joined.filter((name) => name !== YOU);
  const isReady = left === 0 && asked.length > 0;

  function changeMode(next: Mode) {
    setAmounts(equalAmountsOf(joined));
    setMode(next);
  }

  function changeJoined(name: string, isIn: boolean) {
    const others = joined.filter((person) => person !== name);
    if (isIn) {
      others.push(name);
    }
    const next = PEOPLE.filter((person) => others.includes(person));
    if (next.length === 0) {
      setAmounts(equalAmountsOf(joined));
      return;
    }
    setJoined(next);
    setAmounts(equalAmountsOf(next));
  }

  function changeAmount(name: string, typed: string) {
    setAmounts({ ...amounts, [name]: moneyTextOf(typed) });
  }

  if (isSent) {
    return (
      <Panel title='Split the bill'>
        <Outcome
          tone='success'
          title='Requests sent'
          text='You will see each payment here as soon as it lands.'
        >
          <Button
            type='button'
            variant='outline'
            onClick={() => setIsSent(false)}
          >
            Change the split
          </Button>
        </Outcome>
      </Panel>
    );
  }

  return (
    <Panel title='Split the bill' hint='Dinner at The Copper Pot'>
      <div className='flex flex-wrap items-end justify-between gap-3'>
        <span className='text-3xl font-semibold tabular-nums'>
          {moneyOfCents(TOTAL_CENTS)}
        </span>
        <Segments
          value={mode}
          segments={MODES}
          label='How to split'
          onValueChange={changeMode}
        />
      </div>
      <ul className='flex flex-col'>
        {PEOPLE.map((name) => {
          const isIn = joined.includes(name);
          const isTyped = isCustom && isIn;
          return (
            <li key={name} className={ROW}>
              <Checkbox
                aria-label={`Include ${name}`}
                checked={isIn}
                onCheckedChange={(next) => changeJoined(name, next)}
              />
              <Avatar seed={name} className='size-7' />
              <span className='min-w-0 flex-1 truncate text-[13px] font-medium'>
                {name}
              </span>
              {isTyped && (
                <Input
                  inputMode='decimal'
                  aria-label={`Amount for ${name}`}
                  className='w-24 text-end tabular-nums'
                  value={amounts[name]}
                  onValueChange={(typed) => changeAmount(name, typed)}
                />
              )}
              {!isTyped && (
                <span className='text-[13px] tabular-nums'>
                  {moneyOfCents(shareOf(name))}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      <p
        aria-live='polite'
        className={cn('text-xs tabular-nums', leftInkOf(left))}
      >
        {leftWordsOf(left)}
      </p>
      <MorphButton
        type='button'
        state={morphStateOf(sending.isWorking)}
        labels={{
          idle: askLabelOf(asked.length),
          busy: 'Sending the requests',
          done: 'Sent',
        }}
        size='lg'
        className='w-full'
        disabled={!isReady}
        onClick={sending.start}
      />
    </Panel>
  );
}
