'use client';

import {
  AudioLinesIcon,
  MicIcon,
  SearchIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { Input } from '@/registry/ndeko/ui/input';

import { focusLater, holdTyping } from './dom';
import {
  clockOf,
  listedOf,
  openActionsOf,
  show,
  start,
  type Meeting,
} from './model';
import type { Store } from './store';

const ROW =
  'flex w-full min-w-0 cursor-pointer flex-col gap-0.5 rounded-lg px-2.5 py-2 text-start outline-none transition-colors duration-150 focus-visible:ring-[3px] focus-visible:ring-ring/25';

function rowToneOf(isOpen: boolean) {
  if (isOpen) {
    return 'bg-foreground/[0.07]';
  }
  return 'hover:bg-foreground/[0.04]';
}

function currentOf(isOpen: boolean) {
  if (isOpen) {
    return 'page';
  }
  return undefined;
}

function statusOf(meeting: Meeting) {
  if (!meeting.isFinished) {
    return 'Not finished';
  }
  const left = openActionsOf(meeting);
  if (left === 0) {
    return 'All done';
  }
  return `${countOf(left, 'action')} left`;
}

type MeetingRowProps = {
  store: Store;
  meeting: Meeting;
};

function MeetingRow({ store, meeting }: MeetingRowProps) {
  const { recorder, act } = store;
  const { id } = meeting;
  const isOpen = recorder.open === id;

  function showMeeting() {
    act((current) => show(current, id));
    focusLater('[data-sheet-open="meetings"]');
  }

  return (
    <li>
      <button
        type='button'
        aria-current={currentOf(isOpen)}
        className={cn(ROW, rowToneOf(isOpen))}
        onClick={showMeeting}
      >
        <span className='flex min-w-0 items-center gap-2'>
          <span className='min-w-0 flex-1 truncate text-[13px] font-medium'>
            {meeting.title}
          </span>
          {!meeting.isFinished && (
            <span
              aria-hidden='true'
              className='bg-destructive size-1.5 shrink-0 rounded-full'
            />
          )}
        </span>
        <span className='text-muted-foreground flex min-w-0 items-center justify-between gap-2 text-xs tabular-nums'>
          <span className='truncate'>
            {meeting.when}, {clockOf(meeting.heard)}
          </span>
          <span className='shrink-0'>{statusOf(meeting)}</span>
        </span>
      </button>
    </li>
  );
}

export function Meetings({ store }: { store: Store }) {
  const { recorder, act } = store;
  const listed = listedOf(recorder);
  const isBusy = recorder.phase !== 'idle';

  function startRecording() {
    act(start);
    focusLater('[aria-label="Mark this moment"]');
  }

  function search(query: string) {
    act((current) => ({ ...current, query }));
  }

  function press(event: React.KeyboardEvent) {
    holdTyping(event);
    if (event.key === 'Escape') {
      search('');
    }
  }

  return (
    <div className='flex min-h-0 w-full flex-1 flex-col gap-3'>
      <div className='flex h-8 shrink-0 items-center gap-2 px-2'>
        <AudioLinesIcon className='text-primary-ink size-4.5' />
        <span className='text-sm font-semibold'>Earshot</span>
      </div>
      <Button className='w-full' disabled={isBusy} onClick={startRecording}>
        <MicIcon />
        Record a meeting
      </Button>
      {isBusy && (
        <p className='text-muted-foreground px-2 text-xs'>
          Finish the current recording to start another.
        </p>
      )}
      <div role='search' className='relative'>
        <SearchIcon className='text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2' />
        <Input
          type='search'
          aria-label='Search meetings'
          placeholder='Search meetings'
          className='ps-8'
          value={recorder.query}
          onValueChange={search}
          onKeyDown={press}
        />
      </div>
      <nav aria-label='Meetings' className='min-h-0 flex-1 overflow-y-auto'>
        {listed.length === 0 && (
          <p className='text-muted-foreground px-2 py-6 text-center text-[13px]'>
            No meeting has this name.
          </p>
        )}
        <ul className='flex flex-col gap-px'>
          {listed.map((meeting) => (
            <MeetingRow key={meeting.id} store={store} meeting={meeting} />
          ))}
        </ul>
      </nav>
    </div>
  );
}
