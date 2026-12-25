'use client';

import {
  BookmarkIcon,
  MicIcon,
  PauseIcon,
  StopIcon,
  TrashIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { LevelBars } from '@/registry/ndeko/ui/level-bars';
import { Spinner } from '@/registry/ndeko/ui/spinner';

import {
  clockOf,
  isLiveOpen,
  liveSecondsOf,
  mark,
  show,
  stop,
  toggle,
} from './model';
import type { Store } from './store';

const BAR =
  'bg-popover ring-border hairline-ring pointer-events-auto flex h-14 max-w-full items-center gap-1 rounded-full px-2.5 shadow-[0_12px_32px_-12px_rgb(0_0_0/0.28)] transition-[opacity,translate] duration-200 starting:translate-y-2 starting:opacity-0 motion-reduce:transition-opacity';

function toggleLabelOf(isRecording: boolean) {
  if (isRecording) {
    return 'Pause recording';
  }
  return 'Resume recording';
}

function dotToneOf(isRecording: boolean) {
  if (isRecording) {
    return 'bg-destructive';
  }
  return 'bg-muted-foreground/50';
}

type StoreProps = {
  store: Store;
};

function Clock({ store }: StoreProps) {
  const { recorder } = store;
  const isRecording = recorder.phase === 'recording';

  return (
    <div className='flex items-center gap-2.5 ps-2 pe-1'>
      <span
        aria-hidden='true'
        className={cn(
          'size-2 shrink-0 rounded-full transition-colors duration-150',
          dotToneOf(isRecording)
        )}
      />
      <span role='timer' className='w-11 text-sm font-medium tabular-nums'>
        {clockOf(liveSecondsOf(recorder))}
      </span>
      <LevelBars
        isActive={isRecording}
        count={14}
        className='h-6 @max-md:hidden'
      />
    </div>
  );
}

export function RecorderBar({ store }: StoreProps) {
  const { recorder, act } = store;
  const { phase, live } = recorder;
  const isRecording = phase === 'recording';
  const isAway = live !== null && !isLiveOpen(recorder);
  if (phase === 'idle') {
    return null;
  }
  if (phase === 'writing') {
    return (
      <div role='status' className={cn(BAR, 'gap-2.5 px-5 text-[13px]')}>
        <Spinner className='size-4' />
        Writing the summary
      </div>
    );
  }

  function askToDiscard() {
    act((current) => ({ ...current, isDiscarding: true }));
  }

  return (
    <div role='group' aria-label='Recorder' className={BAR}>
      <Clock store={store} />
      {isAway && (
        <Button
          variant='ghost'
          size='sm'
          className='@max-md:hidden'
          onClick={() => act((current) => show(current, live))}
        >
          Show transcript
        </Button>
      )}
      <Button
        variant='ghost'
        size='icon-sm'
        aria-label='Mark this moment'
        onClick={() => act(mark)}
      >
        <BookmarkIcon />
      </Button>
      <Button
        variant='ghost'
        size='icon-sm'
        aria-label='Discard this recording'
        onClick={askToDiscard}
      >
        <TrashIcon />
      </Button>
      <Button
        variant='secondary'
        size='icon-sm'
        aria-label={toggleLabelOf(isRecording)}
        onClick={() => act(toggle)}
      >
        {isRecording && <PauseIcon />}
        {!isRecording && <MicIcon />}
      </Button>
      <Button size='sm' onClick={() => act(stop)}>
        <StopIcon />
        Finish
      </Button>
    </div>
  );
}
