'use client';

import { useEffect, useRef } from 'react';

import {
  CaptionsIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  PlaylistIcon,
  XIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { MeshTile } from '@/registry/ndeko/ui/mesh-tile';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';

import { albumOf, trackOf, type Track } from './data';
import {
  clearUpcoming,
  lyricIndexOf,
  moveEntry,
  playEntry,
  playingOf,
  removeEntry,
  seek,
  upcomingOf,
  type Panel,
  type QueueEntry,
} from './model';
import { EmptyNote } from './parts';
import type { Store } from './store';

const LINE =
  'w-full cursor-pointer rounded-md px-2 py-1 text-start text-base leading-snug font-medium text-balance outline-none transition-[color,opacity] duration-200 focus-visible:ring-[3px] focus-visible:ring-ring/25';

const SEGMENTS: readonly Segment<Panel>[] = [
  { value: 'queue', label: 'Queue' },
  { value: 'lyrics', label: 'Lyrics' },
];

function lineToneOf(isCurrent: boolean) {
  if (isCurrent) {
    return 'text-foreground';
  }
  return 'text-muted-foreground hover:text-foreground';
}

function markOf(isCurrent: boolean) {
  if (isCurrent) {
    return 'current';
  }
  return undefined;
}

function scrollBehaviorOf(isCalm: boolean): ScrollBehavior {
  if (isCalm) {
    return 'auto';
  }
  return 'smooth';
}

function centerCurrentLine(list: HTMLElement) {
  const line = list.querySelector('[data-lyric="current"]');
  if (!line) {
    return;
  }
  const text = line.getBoundingClientRect();
  const frame = list.getBoundingClientRect();
  const middle = text.top + text.height / 2;
  const center = frame.top + frame.height / 2;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  list.scrollBy({
    top: middle - center,
    behavior: scrollBehaviorOf(preference.matches),
  });
}

type StoreProps = {
  store: Store;
};

type QueueRowProps = StoreProps & {
  entry: QueueEntry;
  isFirst: boolean;
  isLast: boolean;
};

function QueueRow({ store, entry, isFirst, isLast }: QueueRowProps) {
  const { act } = store;
  const { key } = entry;
  const track = trackOf(entry.track);
  const album = albumOf(track.album);

  return (
    <li className='group/entry hover:bg-foreground/[0.04] focus-within:bg-foreground/[0.04] flex items-center rounded-lg pe-1 transition-[background-color,opacity] duration-150 starting:opacity-0'>
      <button
        type='button'
        aria-label={`Play ${track.title}`}
        className='focus-visible:ring-ring/25 flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-lg p-1.5 text-start outline-none focus-visible:ring-[3px]'
        onClick={() => act((player) => playEntry(player, key))}
      >
        <MeshTile seed={album.title} className='size-8 rounded-md' />
        <span className='flex min-w-0 flex-col'>
          <span className='truncate text-[13px] font-medium'>
            {track.title}
          </span>
          <span className='text-muted-foreground truncate text-xs'>
            {album.artist}
          </span>
        </span>
      </button>
      <div className='flex opacity-0 transition-opacity duration-150 group-focus-within/entry:opacity-100 group-hover/entry:opacity-100 pointer-coarse:opacity-100'>
        <Button
          variant='ghost'
          size='icon-sm'
          className='text-muted-foreground size-6 rounded-full'
          disabled={isFirst}
          aria-label={`Move ${track.title} up`}
          onClick={() => act((player) => moveEntry(player, key, -1))}
        >
          <ChevronUpIcon className='size-3.5' />
        </Button>
        <Button
          variant='ghost'
          size='icon-sm'
          className='text-muted-foreground size-6 rounded-full'
          disabled={isLast}
          aria-label={`Move ${track.title} down`}
          onClick={() => act((player) => moveEntry(player, key, 1))}
        >
          <ChevronDownIcon className='size-3.5' />
        </Button>
        <Button
          variant='ghost'
          size='icon-sm'
          className='text-muted-foreground size-6 rounded-full'
          aria-label={`Remove ${track.title} from the queue`}
          onClick={() => act((player) => removeEntry(player, key))}
        >
          <XIcon className='size-3.5' />
        </Button>
      </div>
    </li>
  );
}

function Queue({ store }: StoreProps) {
  const { player, act } = store;
  const upcoming = upcomingOf(player);
  const count = upcoming.length;
  const isEmpty = count === 0;

  return (
    <>
      <div className='flex h-7 shrink-0 items-center justify-between ps-1.5'>
        <h2 className='text-muted-foreground text-xs font-medium tabular-nums'>
          Next up, {countOf(count, 'song')}
        </h2>
        {!isEmpty && (
          <Button
            variant='ghost'
            size='sm'
            className='text-muted-foreground'
            onClick={() => act(clearUpcoming)}
          >
            Clear queue
          </Button>
        )}
      </div>
      {isEmpty && (
        <EmptyNote
          title='Nothing is queued'
          line='Choose Add to queue in the menu of a song.'
          icon={<PlaylistIcon className='size-4' />}
        />
      )}
      <ol className='flex min-h-0 flex-1 flex-col gap-px overflow-y-auto pb-2'>
        {upcoming.map((entry, index) => (
          <QueueRow
            key={entry.key}
            store={store}
            entry={entry}
            isFirst={index === 0}
            isLast={index + 1 === count}
          />
        ))}
      </ol>
    </>
  );
}

function Lyrics({ store, track }: StoreProps & { track: Track }) {
  const { player, act } = store;
  const listRef = useRef<HTMLOListElement>(null);
  const current = lyricIndexOf(player, track);

  useEffect(() => {
    if (listRef.current) {
      centerCurrentLine(listRef.current);
    }
  }, [current]);

  if (track.lyrics.length === 0) {
    return (
      <EmptyNote
        title='No lyrics for this song'
        line='Breakwater and Windfall have theirs.'
        icon={<CaptionsIcon className='size-4' />}
      />
    );
  }

  return (
    <ol
      ref={listRef}
      className='flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto py-10'
    >
      {track.lyrics.map((line, index) => {
        const isCurrent = index === current;
        return (
          <li key={line.at}>
            <button
              type='button'
              data-lyric={markOf(isCurrent)}
              className={cn(LINE, lineToneOf(isCurrent))}
              onClick={() => act((latest) => seek(latest, line.at))}
            >
              {line.text}
            </button>
          </li>
        );
      })}
    </ol>
  );
}

type SidePanelProps = StoreProps & {
  panel: Panel;
};

export function SidePanel({ store, panel }: SidePanelProps) {
  const { player, act } = store;
  const track = playingOf(player);
  const showsLyrics = panel === 'lyrics' && track !== null;

  return (
    <div className='flex min-h-0 flex-1 flex-col gap-3'>
      <Segments
        label='Panel'
        value={panel}
        segments={SEGMENTS}
        onValueChange={(value) =>
          act((current) => ({ ...current, panel: value }))
        }
        className='shrink-0'
      />
      {panel === 'queue' && <Queue store={store} />}
      {showsLyrics && <Lyrics store={store} track={track} />}
    </div>
  );
}
