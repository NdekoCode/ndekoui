'use client';

import { useState } from 'react';

import { countOf } from '@/registry/ndeko/lib/words';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';

import { CUSTOMERS, type Customer } from './_parts/fields';

const WORD =
  'text-primary-ink bg-primary/10 hover:bg-primary/15 focus-visible:ring-ring/40 data-popup-open:bg-primary/20 mx-0.5 inline-flex cursor-pointer items-center rounded-md px-1.5 outline-none transition-colors duration-150 focus-visible:ring-[3px]';

const SENTENCE =
  'text-xl leading-10 font-medium text-pretty sm:text-2xl sm:leading-[2.75rem]';

type Choice<Value> = {
  words: string;
  value: Value;
};

const ANY_TOWN = 'any town';

const TOWNS = [ANY_TOWN, 'Harbor Row', 'Mill Bridge', 'Pinecrest', 'Saltmarsh'];

const PLANS: Choice<string | null>[] = [
  { words: 'with or without a plan', value: null },
  { words: 'on a weekly plan', value: 'Weekly' },
  { words: 'on a monthly plan', value: 'Monthly' },
  { words: 'without a plan', value: 'None' },
];

/** The most days since the last visit. */
const VISITS: Choice<number>[] = [
  { words: 'this week', value: 7 },
  { words: 'this month', value: 31 },
  { words: 'this season', value: 92 },
  { words: 'at any time', value: Infinity },
];

/** The fewest orders. */
const ORDERS: Choice<number>[] = [
  { words: 'at least once', value: 1 },
  { words: 'more than 10 times', value: 11 },
  { words: 'more than 30 times', value: 31 },
  { words: 'more than 100 times', value: 101 },
];

type Phrase = {
  plan: Choice<string | null>;
  town: string;
  orders: Choice<number>;
  visit: Choice<number>;
};

const FIRST_PHRASE: Phrase = {
  plan: PLANS[1],
  town: ANY_TOWN,
  orders: ORDERS[2],
  visit: VISITS[0],
};

const WIDEST_PHRASE: Phrase = {
  plan: PLANS[0],
  town: ANY_TOWN,
  orders: ORDERS[0],
  visit: VISITS[3],
};

function isWidest(phrase: Phrase) {
  const parts = Object.keys(WIDEST_PHRASE) as (keyof Phrase)[];
  return parts.every((part) => phrase[part] === WIDEST_PHRASE[part]);
}

function accepts(phrase: Phrase, customer: Customer) {
  const { plan, town, orders, visit } = phrase;
  const hasTown = town === ANY_TOWN || town === customer.town;
  const hasPlan = plan.value === null || plan.value === customer.plan;
  const hasOrders = customer.orders >= orders.value;
  const hasVisit = customer.lastVisit <= visit.value;
  return [hasTown, hasPlan, hasOrders, hasVisit].every(Boolean);
}

type PhraseWordProps = {
  label: string;
  value: string;
  words: string[];
  onChoose: (words: string) => void;
};

function PhraseWord({ label, value, words, onChoose }: PhraseWordProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={WORD} aria-label={`${label}: ${value}`}>
        {value}
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuRadioGroup value={value} onValueChange={onChoose}>
          {words.map((word) => (
            <DropdownMenuRadioItem key={word} value={word} closeOnClick>
              {word}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

type PhraseChoiceProps<Value> = {
  label: string;
  choice: Choice<Value>;
  choices: Choice<Value>[];
  onChoose: (choice: Choice<Value>) => void;
};

function PhraseChoice<Value>({
  label,
  choice,
  choices,
  onChoose,
}: PhraseChoiceProps<Value>) {
  function choose(words: string) {
    const chosen = choices.find((candidate) => candidate.words === words);
    if (chosen) {
      onChoose(chosen);
    }
  }

  return (
    <PhraseWord
      label={label}
      value={choice.words}
      words={choices.map((candidate) => candidate.words)}
      onChoose={choose}
    />
  );
}

export default function QueryBuilder03() {
  const [phrase, setPhrase] = useState(FIRST_PHRASE);
  const customers = CUSTOMERS.filter((customer) => accepts(phrase, customer));

  return (
    <section
      aria-label='Customers in a sentence'
      className='flex w-full max-w-2xl flex-col gap-6'
    >
      <p className={SENTENCE}>
        {'Show me customers '}
        <PhraseChoice
          label='Plan'
          choice={phrase.plan}
          choices={PLANS}
          onChoose={(plan) => setPhrase({ ...phrase, plan })}
        />
        {' from '}
        <PhraseWord
          label='Town'
          value={phrase.town}
          words={TOWNS}
          onChoose={(town) => setPhrase({ ...phrase, town })}
        />
        {' who ordered '}
        <PhraseChoice
          label='Orders'
          choice={phrase.orders}
          choices={ORDERS}
          onChoose={(orders) => setPhrase({ ...phrase, orders })}
        />
        {' and came by '}
        <PhraseChoice
          label='Last visit'
          choice={phrase.visit}
          choices={VISITS}
          onChoose={(visit) => setPhrase({ ...phrase, visit })}
        />
        .
      </p>
      <div className='flex items-center justify-between gap-2'>
        <p
          role='status'
          className='text-muted-foreground text-[13px] tabular-nums'
        >
          {countOf(customers.length, 'customer')}
        </p>
        <Button
          variant='ghost'
          size='sm'
          disabled={isWidest(phrase)}
          onClick={() => setPhrase(WIDEST_PHRASE)}
        >
          Show everyone
        </Button>
      </div>
      <ul
        aria-label='Matching customers'
        className='grid min-h-40 content-start gap-2 sm:grid-cols-2'
      >
        {customers.map((customer) => (
          <li
            key={customer.name}
            className='bg-card hairline-ring ring-border flex items-center gap-3 rounded-xl p-3 shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition-[opacity,scale] duration-200 ease-(--ease-out-strong) motion-reduce:transition-opacity starting:scale-98 starting:opacity-0'
          >
            <Avatar seed={customer.name} className='size-8' />
            <div className='flex min-w-0 flex-col'>
              <span className='truncate text-[13px] font-medium'>
                {customer.name}
              </span>
              <span className='text-muted-foreground truncate text-xs'>
                {customer.town}
              </span>
            </div>
          </li>
        ))}
        {customers.length === 0 && (
          <li className='text-muted-foreground py-10 text-center text-[13px] sm:col-span-2'>
            Nobody fits this sentence. Change one of the words above.
          </li>
        )}
      </ul>
    </section>
  );
}
