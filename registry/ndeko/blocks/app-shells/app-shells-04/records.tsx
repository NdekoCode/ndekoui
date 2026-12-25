'use client';

import { SearchIcon } from '@/registry/ndeko/lib/icons';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import { EmptyState } from '@/registry/ndeko/ui/empty-state';
import { Input } from '@/registry/ndeko/ui/input';
import { SidebarTrigger } from '@/registry/ndeko/ui/sidebar';

import type { DeskItem } from './data';
import {
  changeQuery,
  countTextOf,
  moveOn,
  shownItemsOf,
  STEPS,
  VIEW_LABELS,
  viewOf,
  type DeskProps,
} from './model';

const ROW =
  'hover:bg-foreground/[0.025] flex items-center gap-3 rounded-lg px-3 py-2.5 transition-[background-color,opacity,translate] duration-200 starting:translate-y-1 starting:opacity-0 motion-reduce:transition-none';

type RecordRowProps = {
  item: DeskItem;
  onMoveOn: () => void;
};

function RecordRow({ item, onMoveOn }: RecordRowProps) {
  const step = STEPS[item.view];

  return (
    <li className={ROW}>
      <Avatar seed={item.person} className='size-8' />
      <div className='min-w-0 flex-1'>
        <p className='truncate text-[13px] font-medium'>{item.title}</p>
        <p className='text-muted-foreground truncate text-xs'>
          {`${item.person}, ${item.time}`}
        </p>
      </div>
      {step && (
        <Button
          variant='outline'
          size='sm'
          aria-label={`${step.label}: ${item.title}`}
          onClick={onMoveOn}
        >
          {step.label}
        </Button>
      )}
    </li>
  );
}

export function RecordsPage({ desk, setDesk }: DeskProps) {
  const label = VIEW_LABELS[viewOf(desk)];
  const shown = shownItemsOf(desk);
  const isEmpty = shown.length === 0;
  const hasQuery = desk.query !== '';

  function search(query: string) {
    setDesk((now) => changeQuery(now, query));
  }

  return (
    <>
      <header className='flex h-14 shrink-0 items-center gap-2 px-3 sm:px-4'>
        <SidebarTrigger label='Toggle the views' />
        <h1 className='min-w-0 truncate text-sm font-semibold'>{label}</h1>
        <p className='text-muted-foreground shrink-0 text-xs tabular-nums'>
          {countTextOf(shown.length)}
        </p>
      </header>
      <main className='flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-3 pb-6 sm:px-4'>
        <div className='relative max-w-sm'>
          <SearchIcon className='text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2' />
          <Input
            type='search'
            aria-label={`Search in ${label}`}
            placeholder='Search this view'
            value={desk.query}
            onValueChange={search}
            className='pl-8'
          />
        </div>
        {isEmpty && (
          <EmptyState
            title='Nothing here'
            description='Items you move to this view appear in this list.'
          >
            {hasQuery && (
              <Button variant='outline' onClick={() => search('')}>
                Clear the search
              </Button>
            )}
          </EmptyState>
        )}
        {!isEmpty && (
          <ul className='-mx-1 flex flex-col gap-0.5'>
            {shown.map((item) => (
              <RecordRow
                key={item.id}
                item={item}
                onMoveOn={() => setDesk((now) => moveOn(now, item.id))}
              />
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
