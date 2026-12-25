'use client';

import { formatClock } from '@/registry/ndeko/lib/media-clock';
import { cn } from '@/registry/ndeko/lib/utils';
import { LevelBars } from '@/registry/ndeko/ui/level-bars';

import { type Playlist } from './playlist';
import { type Track } from './tracks';

const ROW =
  'focus-visible:ring-ring/25 hover:bg-foreground/[0.04] flex w-full items-center gap-3 rounded-lg px-2 py-2 text-start transition-colors duration-150 outline-none focus-visible:ring-[3px]';

const CURRENT_ROW = 'bg-primary/10 hover:bg-primary/10';

const NUMBER =
  'text-muted-foreground flex w-5 shrink-0 items-center justify-center text-xs tabular-nums';

const FIGURE = 'text-muted-foreground ms-auto ps-2 text-xs tabular-nums';

function rowLabelOf(track: Track, isPlaying: boolean) {
  if (isPlaying) {
    return `Pause ${track.title}`;
  }
  return `Play ${track.title}`;
}

type TrackRowProps = {
  playlist: Playlist;
  track: Track;
  number: number;
};

export function TrackRow({ playlist, track, number }: TrackRowProps) {
  const isCurrent = playlist.track.id === track.id;
  const isPlaying = isCurrent && playlist.player.isPlaying;

  return (
    <button
      type='button'
      className={cn(ROW, isCurrent && CURRENT_ROW)}
      aria-label={rowLabelOf(track, isPlaying)}
      aria-current={isCurrent || undefined}
      onClick={() => playlist.pick(track)}
    >
      <span className={NUMBER}>
        {isCurrent && (
          <LevelBars isActive={isPlaying} count={3} className='h-3 gap-0.5' />
        )}
        {!isCurrent && number}
      </span>
      <span className='min-w-0 flex-1'>
        <span className='block truncate text-[13px] font-medium'>
          {track.title}
        </span>
        <span className='text-muted-foreground block truncate text-xs'>
          {track.artist}
        </span>
      </span>
      <span className={FIGURE}>{formatClock(track.duration)}</span>
    </button>
  );
}
