'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { MusicIcon, XIcon } from '@/registry/ndeko/lib/icons';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { EmptyState } from '@/registry/ndeko/ui/empty-state';
import { MeshTile } from '@/registry/ndeko/ui/mesh-tile';
import { Sortable } from '@/registry/ndeko/ui/sortable';

const CARD =
  'bg-background hairline-ring ring-border w-full min-w-0 max-w-md rounded-2xl p-1';

const SONGS = [
  {
    title: 'Slow Ferry Home',
    artist: 'Quiet Ferries',
    seconds: 221,
  },
  {
    title: 'Marigold Street',
    artist: 'Ode Marrow',
    seconds: 194,
  },
  {
    title: 'Nine Small Rooms',
    artist: 'The Slow Lifts',
    seconds: 263,
  },
  {
    title: 'Salt on the Window',
    artist: 'Ines Calder',
    seconds: 178,
  },
  {
    title: 'Last Train to Vellin',
    artist: 'Quiet Ferries',
    seconds: 305,
  },
];

type Song = (typeof SONGS)[number];

function clockOf(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const rest = String(seconds % 60).padStart(2, '0');
  return `${minutes}:${rest}`;
}

function summaryOf(songs: readonly Song[]) {
  let seconds = 0;
  for (const song of songs) {
    seconds += song.seconds;
  }
  return `${countOf(songs.length, 'song')}, ${clockOf(seconds)}`;
}

function nextTextOf(songs: readonly Song[]) {
  if (songs.length === 0) {
    return 'Nothing plays next';
  }
  return `Next: ${songs[0].title}`;
}

type SongRowProps = { song: Song; onRemove: () => void };

function SongRow({ song, onRemove }: SongRowProps) {
  return (
    <div className='flex min-w-0 flex-1 items-center gap-3 py-2 pe-2'>
      <MeshTile seed={song.title} className='size-9 shrink-0 rounded-md' />
      <div className='min-w-0 flex-1'>
        <p className='truncate text-[13px] font-medium'>{song.title}</p>
        <p className='text-muted-foreground truncate text-xs'>{song.artist}</p>
      </div>
      <span className='text-muted-foreground text-xs tabular-nums'>
        {clockOf(song.seconds)}
      </span>
      <Button
        variant='ghost'
        size='icon-sm'
        aria-label={`Remove ${song.title}`}
        onClick={onRemove}
      >
        <XIcon />
      </Button>
    </div>
  );
}

export default function Sortable01() {
  const [songs, setSongs] = useState(SONGS);

  function remove(song: Song) {
    setSongs(songs.filter((listed) => listed !== song));
    toast(`${song.title} left the queue`, {
      action: { label: 'Undo', onClick: () => setSongs(songs) },
    });
  }

  return (
    <section aria-label='Queue' className={CARD}>
      <div className='flex items-baseline justify-between gap-3 px-3 py-2.5'>
        <h3 className='min-w-0 truncate text-sm font-medium'>
          {nextTextOf(songs)}
        </h3>
        <p className='text-muted-foreground shrink-0 text-xs tabular-nums'>
          {summaryOf(songs)}
        </p>
      </div>
      {songs.length === 0 && (
        <EmptyState
          title='The queue is empty'
          description='The music stops after this song.'
          icon={<MusicIcon />}
        >
          <Button variant='outline' onClick={() => setSongs(SONGS)}>
            Bring the songs back
          </Button>
        </EmptyState>
      )}
      <Sortable
        items={songs}
        aria-label='Songs that play next'
        hasHandle
        className='gap-1'
        onReorder={setSongs}
        getKey={(song) => song.title}
        getLabel={(song) => song.title}
        renderItem={(song) => (
          <SongRow song={song} onRemove={() => remove(song)} />
        )}
      />
    </section>
  );
}
