'use client';

import { useState } from 'react';

import { ArchiveIcon, LogOutIcon, PlusIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { wordsOf } from '@/registry/ndeko/lib/words';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import { Checkbox } from '@/registry/ndeko/ui/checkbox';
import { EmptyState } from '@/registry/ndeko/ui/empty-state';
import { Input } from '@/registry/ndeko/ui/input';

import { CHORES, FALLBACK_NAME, PRODUCT_NAME, type Chore } from './data';
import { BrandLine, StepTitle, usePageFocus } from './parts';
import type { Session } from './session';

function firstNameOf(name: string) {
  const [first = FALLBACK_NAME] = wordsOf(name);
  return first;
}

function toneOf(isDone: boolean) {
  if (isDone) {
    return 'text-muted-foreground line-through';
  }
  return 'text-foreground';
}

function leftLineOf(chores: Chore[]) {
  const left = chores.filter((chore) => !chore.isDone).length;
  if (left === 0) {
    return 'Everything is done.';
  }
  if (left === 1) {
    return '1 thing left for the house.';
  }
  return `${left} things left for the house.`;
}

function toggled(chores: Chore[], id: number) {
  return chores.map((chore) => {
    if (chore.id !== id) {
      return chore;
    }
    return { ...chore, isDone: !chore.isDone };
  });
}

type HomeScreenProps = {
  session: Session;
};

export function HomeScreen({ session }: HomeScreenProps) {
  const [chores, setChores] = useState(CHORES);
  const [nextId, setNextId] = useState(CHORES.length);
  const [draft, setDraft] = useState('');
  const { focusTitle } = usePageFocus();
  const owner = session.name.value;
  const label = draft.trim();
  const hasDone = chores.some((chore) => chore.isDone);

  function add(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (label === '') {
      return;
    }
    setChores([...chores, { id: nextId, label, owner: 'You', isDone: false }]);
    setNextId(nextId + 1);
    setDraft('');
  }

  function clearDone() {
    setChores(chores.filter((chore) => !chore.isDone));
    focusTitle();
  }

  return (
    <div
      data-auth-page='true'
      className='bg-sidebar text-foreground flex min-h-dvh w-full flex-col gap-10 px-4 py-6 sm:px-8'
    >
      <header className='mx-auto flex w-full max-w-2xl items-center justify-between gap-4'>
        <BrandLine name={PRODUCT_NAME}>
          <ArchiveIcon className='size-4' />
        </BrandLine>
        <div className='flex items-center gap-2'>
          <Avatar seed={owner} />
          <Button variant='ghost' onClick={() => session.goTo('sign-in')}>
            <LogOutIcon />
            Sign out
          </Button>
        </div>
      </header>
      <main className='mx-auto flex w-full max-w-2xl flex-col gap-6'>
        <StepTitle title={`Good evening, ${firstNameOf(owner)}`} takesFocus>
          {leftLineOf(chores)}
        </StepTitle>
        <section
          aria-label='House list'
          className='bg-card hairline-ring ring-border rounded-xl p-2'
        >
          <form onSubmit={add} className='flex items-center gap-2 p-1.5'>
            <Input
              aria-label='Add something to the list'
              placeholder='Add something for the house'
              value={draft}
              onValueChange={setDraft}
              className='min-w-0 flex-1'
            />
            <Button type='submit' size='lg' disabled={label === ''}>
              <PlusIcon />
              Add
            </Button>
          </form>
          {chores.length === 0 && (
            <EmptyState
              title='Nothing on the list'
              description='Add the first thing the house needs.'
            />
          )}
          <ul>
            {chores.map((chore) => (
              <li key={chore.id}>
                <label className='hover:bg-foreground/[0.03] flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2.5 transition-colors duration-150'>
                  <Checkbox
                    checked={chore.isDone}
                    onCheckedChange={() => setChores(toggled(chores, chore.id))}
                  />
                  <span
                    className={cn(
                      'min-w-0 flex-1 truncate text-[13px] transition-colors duration-150',
                      toneOf(chore.isDone)
                    )}
                  >
                    {chore.label}
                  </span>
                  <span className='text-muted-foreground shrink-0 text-xs'>
                    {chore.owner}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </section>
        {hasDone && (
          <Button variant='outline' className='w-fit' onClick={clearDone}>
            Clear finished
          </Button>
        )}
      </main>
    </div>
  );
}
