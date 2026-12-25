import {
  ChevronLeftIcon,
  ChevronRightIcon,
  MenuIcon,
  PlusIcon,
} from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';

import { TODAY } from './data';
import { longDateOf, monthTitleOf, weekStartOf } from './dates';
import { focusLater } from './dom';
import { goTo, step, type Agenda, type View } from './model';
import { startEvent } from './sidebar';
import type { Store } from './store';

const VIEWS: readonly Segment<View>[] = [
  { value: 'week', label: 'Week' },
  { value: 'day', label: 'Day' },
];

function titleOf({ view, day }: Agenda, isNarrow: boolean) {
  if (isNarrow) {
    return monthTitleOf(day);
  }
  if (view === 'day') {
    return longDateOf(day);
  }
  return monthTitleOf(weekStartOf(day));
}

type ToolbarProps = {
  store: Store;
  isNarrow: boolean;
};

export function Toolbar({ store, isNarrow }: ToolbarProps) {
  const { agenda, act } = store;

  function openNav() {
    act((agenda) => ({ ...agenda, isNavOpen: true }));
    focusLater('[data-sheet-close="calendars"]');
  }

  return (
    <header className='flex h-14 shrink-0 items-center gap-1.5 px-3 @4xl:px-4'>
      <Button
        variant='ghost'
        size='icon-sm'
        className='@4xl:hidden'
        aria-label='Open the calendars'
        data-sheet-open='calendars'
        onClick={openNav}
      >
        <MenuIcon />
      </Button>
      <h1 className='min-w-0 flex-1 truncate text-base font-semibold tabular-nums'>
        {titleOf(agenda, isNarrow)}
      </h1>
      <Button
        variant='outline'
        size='sm'
        onClick={() => act((agenda) => goTo(agenda, TODAY))}
      >
        Today
      </Button>
      <Button
        variant='ghost'
        size='icon-sm'
        aria-label='Earlier'
        onClick={() => act((agenda) => step(agenda, false))}
      >
        <ChevronLeftIcon />
      </Button>
      <Button
        variant='ghost'
        size='icon-sm'
        aria-label='Later'
        onClick={() => act((agenda) => step(agenda, true))}
      >
        <ChevronRightIcon />
      </Button>
      <Segments
        label='Calendar view'
        value={agenda.view}
        segments={VIEWS}
        onValueChange={(view) => act((agenda) => ({ ...agenda, view }))}
        className='@max-4xl:hidden'
      />
      <Button
        size='icon-sm'
        className='@4xl:hidden'
        aria-label='New event'
        onClick={() => startEvent(store)}
      >
        <PlusIcon />
      </Button>
    </header>
  );
}
