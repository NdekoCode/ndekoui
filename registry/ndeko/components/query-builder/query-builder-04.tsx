'use client';

import { useEffect, useState } from 'react';

import { useTimeouts } from '@/registry/ndeko/hooks/use-timeouts';
import { PlusIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { Spinner } from '@/registry/ndeko/ui/spinner';

import { CARD, RuleRow } from './_parts/controls';
import { CUSTOMERS, type Customer } from './_parts/fields';
import {
  ROOT,
  isQueryReady,
  matchingOf,
  queryOf,
  withNewRule,
} from './_parts/query';

const COUNT_MS = 500;

const SEGMENT_NAME = 'Autumn letter';

const DOT =
  'bg-foreground/10 data-in:bg-primary block aspect-square rounded-full transition-colors duration-300 motion-reduce:transition-none';

const FIRST_QUERY = queryOf([
  { field: 'lastVisit', test: 'is under', value: '30' },
  { field: 'spent', test: 'is over', value: '400' },
]);

function namesOf(customers: Customer[]) {
  return customers.map((customer) => customer.name).join();
}

function shareTextOf(count: number) {
  const share = Math.floor((count * 100) / CUSTOMERS.length);
  return `${share}% of all customers`;
}

/** The town with the most customers comes first. */
function townsIn(customers: Customer[]) {
  const counts = new Map<string, number>();
  for (const { town } of customers) {
    const count = counts.get(town) ?? 0;
    counts.set(town, count + 1);
  }
  return [...counts].sort((first, second) => second[1] - first[1]);
}

function sentTextOf(count: number | null) {
  if (count === null) {
    return '';
  }
  return `The letter went to ${countOf(count, 'customer')}`;
}

export default function QueryBuilder04() {
  const [query, setQuery] = useState(FIRST_QUERY);
  const [counted, setCounted] = useState(() => matchingOf(FIRST_QUERY));
  const [isSending, setIsSending] = useState(false);
  const [sentCount, setSentCount] = useState<number | null>(null);
  const { schedule } = useTimeouts();
  const isCounting = namesOf(matchingOf(query)) !== namesOf(counted);
  const isBusy = isCounting || isSending;
  const isWrong = !isQueryReady(query) || counted.length === 0;

  useEffect(() => {
    const timer = setTimeout(() => setCounted(matchingOf(query)), COUNT_MS);
    return () => clearTimeout(timer);
  }, [query]);

  function finish() {
    setIsSending(false);
    setSentCount(counted.length);
  }

  function send() {
    setIsSending(true);
    setSentCount(null);
    schedule(finish, COUNT_MS * 2);
  }

  return (
    <section
      aria-label='Who gets the letter'
      className={cn(CARD, 'max-w-3xl md:flex-row')}
    >
      <div className='flex min-w-0 flex-1 flex-col gap-3 p-4'>
        <div className='flex flex-col'>
          <h3 className='text-sm font-medium'>{SEGMENT_NAME}</h3>
          <p className='text-muted-foreground text-xs'>
            Everyone who meets every rule gets the letter.
          </p>
        </div>
        {query.map(
          (node) =>
            node.kind === 'rule' && (
              <RuleRow
                key={node.id}
                node={node}
                query={query}
                onChange={setQuery}
              />
            )
        )}
        <Button
          variant='ghost'
          size='sm'
          className='w-fit'
          onClick={() => setQuery(withNewRule(query, ROOT))}
        >
          <PlusIcon />
          Rule
        </Button>
      </div>
      <aside
        aria-label='Size of the group'
        className='hairline-t border-border md:hairline-l flex flex-col gap-4 p-4 md:w-64 md:shrink-0 md:border-t-0'
      >
        <div className='flex items-end justify-between gap-2'>
          <p className='text-4xl font-semibold tabular-nums' aria-live='polite'>
            {counted.length}
          </p>
          {isCounting && <Spinner className='mb-1.5 size-4' label='Counting' />}
          {!isCounting && (
            <p className='text-muted-foreground mb-1 text-xs tabular-nums'>
              {shareTextOf(counted.length)}
            </p>
          )}
        </div>
        <div
          aria-hidden='true'
          className='grid grid-cols-12 gap-1 md:grid-cols-6 md:gap-2'
        >
          {CUSTOMERS.map((customer) => (
            <span
              key={customer.name}
              data-in={counted.includes(customer) || undefined}
              className={DOT}
            />
          ))}
        </div>
        <ul aria-label='Towns' className='flex flex-wrap gap-1'>
          {townsIn(counted).map(([town, count]) => (
            <li
              key={town}
              className='bg-foreground/[0.05] rounded-full px-2 py-0.5 text-xs tabular-nums'
            >
              {`${town} ${count}`}
            </li>
          ))}
          {counted.length === 0 && (
            <li className='text-muted-foreground text-xs'>
              Nobody meets every rule. Remove one to go on.
            </li>
          )}
        </ul>
        <div className='mt-auto flex flex-col gap-2'>
          <Button
            className='w-full'
            disabled={isBusy || isWrong}
            onClick={send}
          >
            {isSending && <Spinner className='size-4' label='Sending' />}
            {`Send to ${countOf(counted.length, 'customer')}`}
          </Button>
          <p role='status' className='text-success-foreground min-h-4 text-xs'>
            {sentTextOf(sentCount)}
          </p>
        </div>
      </aside>
    </section>
  );
}
