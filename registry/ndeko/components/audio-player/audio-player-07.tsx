'use client';

import { cn } from '@/registry/ndeko/lib/utils';
import {
  AudioPlayer,
  MediaClock,
  MediaControls,
  MediaSeekBar,
  PlayButton,
  useMediaPlayer,
  type MediaOptions,
} from '@/registry/ndeko/ui/audio-player';

import { CoverArt } from './_parts/cover-art';
import { CARD, HARBOUR_LIGHT, TrackLabel } from './_parts/tracks';

const SONG: MediaOptions = {
  src: '/audio/harbour-light-short.m4a',
  duration: 48_000,
  canBeSilent: true,
};

const LINES = [
  { start: 0, text: 'Leave the kettle, leave the light' },
  { start: 4_200, text: 'Boats are talking in the bay' },
  { start: 8_600, text: 'Somebody has painted white' },
  { start: 12_900, text: 'Every hour of the day' },
  { start: 17_400, text: 'Harbour light, harbour light' },
  { start: 21_000, text: 'Keep a chair for me tonight' },
  { start: 25_300, text: 'I have walked the longer road' },
  { start: 29_800, text: 'With the weather in my coat' },
  { start: 34_100, text: 'Carried more than I was owed' },
  { start: 38_500, text: 'Set it down inside a boat' },
  { start: 43_000, text: 'Harbour light, harbour light' },
];

const LINE_HEIGHT = 40;

const REACH = 2;

const LYRICS =
  'pt-20 transition-transform duration-300 ease-(--ease-out-strong) motion-reduce:transition-none';

const LINE =
  'focus-visible:ring-ring/25 flex h-10 w-full items-center rounded-md px-4 text-start text-base font-medium outline-none transition-opacity duration-200 focus-visible:ring-[3px] focus-visible:ring-inset sm:text-lg';

function lineIndexAt(position: number) {
  const index = LINES.findLastIndex((line) => line.start <= position);
  return Math.max(0, index);
}

function lineToneOf(index: number, current: number) {
  if (index === current) {
    return 'opacity-100';
  }
  if (index < current) {
    return 'opacity-60 hover:opacity-80';
  }
  return 'opacity-70 hover:opacity-90';
}

function isOutOfReach(index: number, current: number) {
  const distance = Math.abs(index - current);
  return distance > REACH;
}

export default function AudioPlayer07() {
  const player = useMediaPlayer(SONG);
  const current = lineIndexAt(player.position);
  const offset = current * LINE_HEIGHT;

  function singFrom(start: number) {
    player.seek(start);
    player.play();
  }

  return (
    <AudioPlayer
      player={player}
      label='Harbour light by Marlow Quay'
      className={cn(CARD, 'w-full max-w-md overflow-hidden')}
    >
      <MediaControls>
        <div className='relative h-50 overflow-hidden mask-y-from-70%'>
          <ol
            className={LYRICS}
            style={{ transform: `translateY(-${offset}px)` }}
            aria-label='Lyrics'
          >
            {LINES.map((line, index) => (
              <li key={line.start}>
                <button
                  type='button'
                  className={cn(LINE, lineToneOf(index, current))}
                  inert={isOutOfReach(index, current)}
                  aria-current={index === current || undefined}
                  onClick={() => singFrom(line.start)}
                >
                  <span className='truncate'>{line.text}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div className='flex flex-col gap-1 p-3'>
          <MediaSeekBar player={player} label='Seek in Harbour light' />
          <div className='flex items-center gap-3'>
            <CoverArt cover={HARBOUR_LIGHT.cover} className='size-10' />
            <TrackLabel track={HARBOUR_LIGHT} className='flex-1' />
            <MediaClock player={player} />
            <PlayButton player={player} />
          </div>
        </div>
      </MediaControls>
    </AudioPlayer>
  );
}
