'use client';

import { useId, useState } from 'react';

import { PlusIcon, Trash2Icon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { Input } from '@/registry/ndeko/ui/input';
import { Label } from '@/registry/ndeko/ui/label';
import { focusOn } from '@/registry/ndeko/ui/page-moves';

import { CARD, RuleRow } from './_parts/controls';
import {
  ROOT,
  isQueryEmpty,
  matchingOf,
  queryOf,
  withNewRule,
  type Query,
} from './_parts/query';

const TAB =
  'text-muted-foreground hover:text-foreground focus-visible:ring-ring/40 aria-[current=true]:bg-foreground/[0.07] aria-[current=true]:text-foreground flex h-8 shrink-0 cursor-pointer items-center gap-2 rounded-full px-3 text-[13px] outline-none transition-colors duration-150 focus-visible:ring-[3px]';

const NAME_FORM =
  'bg-foreground/[0.03] hairline-t border-border flex flex-wrap items-end gap-2 px-4 py-3 transition-opacity duration-200 starting:opacity-0';

type Saved = {
  id: number;
  name: string;
  query: Query;
};

const FIRST_SAVED: Saved[] = [
  {
    id: 0,
    name: 'Regulars',
    query: queryOf([
      { field: 'plan', test: 'is', value: 'Weekly' },
      { field: 'lastVisit', test: 'is under', value: '5' },
    ]),
  },
  {
    id: 1,
    name: 'Gone quiet',
    query: queryOf([{ field: 'lastVisit', test: 'is over', value: '30' }]),
  },
  {
    id: 2,
    name: 'Big orders',
    query: queryOf([{ field: 'spent', test: 'is over', value: '3000' }]),
  },
];

function isSameQuery(first: Query, second: Query) {
  return JSON.stringify(first) === JSON.stringify(second);
}

function nameProblemOf(saved: Saved[], name: string) {
  const wanted = name.trim().toLowerCase();
  if (wanted === '') {
    return 'Give the filter a name';
  }
  const isTaken = saved.some((filter) => filter.name.toLowerCase() === wanted);
  if (isTaken) {
    return 'Another filter has this name';
  }
  return null;
}

type NameFormProps = {
  fieldId: string;
  saved: Saved[];
  onSave: (name: string) => void;
  onCancel: () => void;
};

function NameForm({ fieldId, saved, onSave, onCancel }: NameFormProps) {
  const [name, setName] = useState('');
  const problem = nameProblemOf(saved, name);
  const shownProblem = name !== '' && problem;

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!problem) {
      onSave(name.trim());
    }
  }

  function pressKey(event: React.KeyboardEvent) {
    if (event.key === 'Escape') {
      onCancel();
    }
  }

  return (
    <form
      className={NAME_FORM}
      noValidate
      onSubmit={submit}
      onKeyDown={pressKey}
    >
      <div className='flex min-w-48 flex-1 flex-col gap-1'>
        <Label htmlFor={fieldId}>Name of the filter</Label>
        <Input
          id={fieldId}
          aria-invalid={Boolean(shownProblem)}
          value={name}
          onValueChange={setName}
        />
      </div>
      <Button type='submit' disabled={problem !== null}>
        Save filter
      </Button>
      <Button type='button' variant='ghost' onClick={onCancel}>
        Cancel
      </Button>
      <p role='status' className='text-destructive-ink min-h-4 w-full text-xs'>
        {shownProblem}
      </p>
    </form>
  );
}

export default function QueryBuilder02() {
  const fieldId = useId();
  const openerId = `${fieldId}-opener`;
  const [saved, setSaved] = useState(FIRST_SAVED);
  const [currentId, setCurrentId] = useState(0);
  const [query, setQuery] = useState(FIRST_SAVED[0].query);
  const [isNaming, setIsNaming] = useState(false);
  const current = saved.find((filter) => filter.id === currentId) ?? saved[0];
  const isChanged = !isSameQuery(current.query, query);
  const customers = matchingOf(query);

  function open(filter: Saved) {
    setCurrentId(filter.id);
    setQuery(filter.query);
    setIsNaming(false);
  }

  function save() {
    const index = saved.indexOf(current);
    setSaved(saved.with(index, { ...current, query }));
  }

  function startNaming() {
    setIsNaming(true);
    focusOn(fieldId);
  }

  function stopNaming() {
    setIsNaming(false);
    focusOn(openerId);
  }

  function saveAs(name: string) {
    const ids = saved.map((filter) => filter.id);
    const id = Math.max(...ids) + 1;
    setSaved([...saved, { id, name, query }]);
    setCurrentId(id);
    stopNaming();
  }

  function remove() {
    const left = saved.filter((filter) => filter !== current);
    setSaved(left);
    setCurrentId(left[0].id);
    setQuery(left[0].query);
  }

  return (
    <section aria-label='Customers' className={cn(CARD, 'max-w-2xl')}>
      <nav
        aria-label='Saved filters'
        className='hairline-b border-border flex gap-1 overflow-x-auto p-2'
      >
        {saved.map((filter) => (
          <button
            key={filter.id}
            type='button'
            aria-current={filter === current || undefined}
            className={TAB}
            onClick={() => open(filter)}
          >
            {filter.name}
            <span className='text-muted-foreground text-xs tabular-nums'>
              {matchingOf(filter.query).length}
            </span>
          </button>
        ))}
      </nav>
      <div className='flex flex-col gap-2 p-4'>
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
        {isQueryEmpty(query) && (
          <p className='text-muted-foreground text-[13px]'>
            No rule, so everyone is in the list.
          </p>
        )}
        <div className='flex flex-wrap items-center gap-1'>
          <Button
            variant='ghost'
            size='sm'
            onClick={() => setQuery(withNewRule(query, ROOT))}
          >
            <PlusIcon />
            Rule
          </Button>
          <div className='ml-auto flex flex-wrap items-center gap-1'>
            {isChanged && (
              <>
                <Button
                  variant='ghost'
                  size='sm'
                  onClick={() => setQuery(current.query)}
                >
                  Undo changes
                </Button>
                <Button variant='outline' size='sm' onClick={save}>
                  Save
                </Button>
              </>
            )}
            <Button
              variant='ghost'
              size='sm'
              id={openerId}
              onClick={startNaming}
            >
              Save as new
            </Button>
            <Button
              variant='ghost'
              size='icon-sm'
              aria-label='Delete this filter'
              disabled={saved.length < 2}
              onClick={remove}
            >
              <Trash2Icon />
            </Button>
          </div>
        </div>
      </div>
      {isNaming && (
        <NameForm
          fieldId={fieldId}
          saved={saved}
          onSave={saveAs}
          onCancel={stopNaming}
        />
      )}
      <ul
        aria-label='Matching customers'
        className='hairline-t border-border flex flex-col'
      >
        {customers.map((customer) => (
          <li
            key={customer.name}
            className='hairline-b border-border flex h-11 items-center gap-3 px-4 text-[13px] transition-opacity duration-200 last:border-b-0 starting:opacity-0'
          >
            <span className='min-w-0 flex-1 truncate font-medium'>
              {customer.name}
            </span>
            <span className='text-muted-foreground hidden text-xs sm:block'>
              {customer.town}
            </span>
            <span className='text-muted-foreground w-20 text-right text-xs tabular-nums'>
              {countOf(customer.orders, 'order')}
            </span>
          </li>
        ))}
        {customers.length === 0 && (
          <li className='text-muted-foreground px-4 py-8 text-center text-[13px]'>
            Nobody matches these rules.
          </li>
        )}
      </ul>
    </section>
  );
}
