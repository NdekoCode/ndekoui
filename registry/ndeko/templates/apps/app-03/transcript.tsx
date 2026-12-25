'use client';

import { useEffect } from 'react';

import { BookmarkIcon, MicIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Avatar } from '@/registry/ndeko/ui/avatar';

import { SPEAKERS } from './data';
import { revealLater } from './dom';
import {
  clockOf,
  isLiveOpen,
  openMeetingOf,
  sharesOf,
  spokenIn,
  toggleSpeaker,
  type Meeting,
  type Recorder,
  type Share,
  type Spoken,
} from './model';
import type { Store } from './store';

const CHIP =
  'inline-flex h-7 max-w-full cursor-pointer items-center gap-1.5 rounded-full ps-1 pe-2.5 text-xs outline-none transition-[background-color,scale] duration-150 active:scale-[0.97] focus-visible:ring-[3px] focus-visible:ring-ring/25';

const LINE =
  'scroll-my-24 flex gap-3 rounded-lg px-3 py-2 transition-[background-color,opacity] duration-200 starting:opacity-0';

function chipToneOf(isChosen: boolean) {
  if (isChosen) {
    return 'bg-primary/10 text-primary-ink';
  }
  return 'bg-foreground/[0.05] hover:bg-foreground/[0.08]';
}

function lineToneOf(isFocused: boolean) {
  if (isFocused) {
    return 'bg-primary/10';
  }
  return 'bg-transparent';
}

function shareStyleOf(share: Share): React.CSSProperties {
  return {
    width: `${share.percent.toFixed(1)}%`,
    backgroundColor: SPEAKERS[share.speaker].color,
  };
}

function followedAt(recorder: Recorder, spoken: readonly Spoken[]) {
  if (recorder.focused !== null) {
    return recorder.focused;
  }
  const isFollowed = isLiveOpen(recorder) && recorder.phase === 'recording';
  if (!isFollowed) {
    return null;
  }
  return spoken.at(-1)?.line.at ?? null;
}

type VoicesProps = {
  store: Store;
  shares: readonly Share[];
};

function Voices({ store, shares }: VoicesProps) {
  const { recorder, act } = store;

  return (
    <section aria-label='Share of the talking' className='flex flex-col gap-2'>
      <div
        aria-hidden='true'
        className='flex h-1.5 gap-0.5 overflow-hidden rounded-full'
      >
        {shares.map((share) => (
          <span
            key={share.speaker}
            className='h-full rounded-full'
            style={shareStyleOf(share)}
          />
        ))}
      </div>
      <div className='flex flex-wrap gap-1'>
        {shares.map(({ speaker, percent }) => {
          const { name } = SPEAKERS[speaker];
          const isChosen = recorder.speaker === speaker;
          return (
            <button
              key={speaker}
              type='button'
              aria-pressed={isChosen}
              className={cn(CHIP, chipToneOf(isChosen))}
              onClick={() => act((current) => toggleSpeaker(current, speaker))}
            >
              <Avatar seed={name} className='size-5' />
              <span className='truncate'>{name}</span>
              <span className='text-muted-foreground tabular-nums'>
                {`${percent.toFixed(0)}%`}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

type SpokenLineProps = {
  said: Spoken;
  isFocused: boolean;
};

function SpokenLine({ said, isFocused }: SpokenLineProps) {
  const { line, text, isMarked } = said;
  const { name } = SPEAKERS[line.speaker];

  return (
    <li
      data-line={line.at}
      aria-current={isFocused || undefined}
      className={cn(LINE, lineToneOf(isFocused))}
    >
      <Avatar seed={name} className='mt-0.5 size-7 shrink-0' />
      <div className='min-w-0 flex-1'>
        <p className='flex items-center gap-2 text-xs'>
          <span className='truncate font-medium'>{name}</span>
          <span className='text-muted-foreground tabular-nums'>
            {clockOf(line.at)}
          </span>
          {isMarked && (
            <span className='text-primary-ink inline-flex items-center gap-1'>
              <BookmarkIcon className='size-3' fill='currentColor' />
              Marked
            </span>
          )}
        </p>
        <p className='pt-0.5 text-[15px] leading-6 text-pretty'>{text}</p>
      </div>
    </li>
  );
}

type MeetingTranscriptProps = {
  store: Store;
  meeting: Meeting;
};

function MeetingTranscript({ store, meeting }: MeetingTranscriptProps) {
  const { recorder } = store;
  const spoken = spokenIn(meeting, recorder.speaker);
  const target = followedAt(recorder, spoken);

  useEffect(() => {
    if (target === null) {
      return;
    }
    return revealLater(`[data-line="${target}"]`);
  }, [target]);

  return (
    <div className='mx-auto flex w-full max-w-2xl flex-col gap-4 px-3 pt-2 pb-36'>
      <div className='px-3'>
        <Voices store={store} shares={sharesOf(meeting)} />
      </div>
      {spoken.length === 0 && (
        <div className='text-muted-foreground flex flex-col items-center gap-2 py-16 text-center'>
          <MicIcon className='size-5' />
          <p className='text-[13px]'>
            Nobody has spoken yet. Words appear here as they are said.
          </p>
        </div>
      )}
      <ol className='flex flex-col gap-0.5'>
        {spoken.map((said) => (
          <SpokenLine
            key={`${meeting.id}-${said.line.at}`}
            said={said}
            isFocused={recorder.focused === said.line.at}
          />
        ))}
      </ol>
    </div>
  );
}

export function Transcript({ store }: { store: Store }) {
  const meeting = openMeetingOf(store.recorder);
  if (!meeting) {
    return null;
  }
  return <MeetingTranscript store={store} meeting={meeting} />;
}
