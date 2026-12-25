'use client';

import { useState } from 'react';

import { ArrowLeftRightIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  MediaClock,
  MediaSeekBar,
  PlayButton,
  useMediaPlayer,
} from '@/registry/ndeko/ui/audio-player';
import { useScrub } from '@/registry/ndeko/ui/media-scrubber';
import { VideoPlayer, VideoStage } from '@/registry/ndeko/ui/video-player';

import { CARD } from './_parts/control-row';
import { Scene } from './_parts/scene';

const STEP = 0.05;

const DIVIDER =
  'group/divider absolute inset-0 z-10 cursor-ew-resize touch-none outline-none select-none';

const LINE =
  'pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_4px_rgb(0_0_0/0.4)]';

const GRIP =
  'absolute top-1/2 left-1/2 flex size-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-black shadow-[0_1px_4px_rgb(0_0_0/0.3)] transition-[scale] duration-150 ease-(--ease-out-strong) group-focus-visible/divider:ring-[3px] group-focus-visible/divider:ring-ring/50 group-data-dragging/divider:scale-110 motion-reduce:transition-none [&_svg]:size-4';

const NAME =
  'pointer-events-none absolute top-3 rounded-md bg-black/60 px-2 py-0.5 text-xs font-medium text-white transition-opacity duration-150';

function movedShareOf(key: string, share: number) {
  switch (key) {
    case 'ArrowLeft':
    case 'ArrowDown':
      return Math.max(0, share - STEP);
    case 'ArrowRight':
    case 'ArrowUp':
      return Math.min(1, share + STEP);
    case 'Home':
      return 0;
    case 'End':
      return 1;
    default:
      return undefined;
  }
}

function nameToneOf(isVisible: boolean) {
  if (isVisible) {
    return 'opacity-100';
  }
  return 'opacity-0';
}

export default function VideoPlayer08() {
  const player = useMediaPlayer({ duration: 52_000 });
  const [share, setShare] = useState(0.5);
  const { trackProps } = useScrub(setShare);
  const percent = Math.round(share * 100);
  const hidden = (1 - share) * 100;

  function pressKey(event: React.KeyboardEvent) {
    const next = movedShareOf(event.key, share);
    if (next === undefined) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    setShare(next);
  }

  return (
    <div className={cn(CARD, 'w-full max-w-2xl p-3')}>
      <VideoPlayer
        player={player}
        label='Compare two cuts'
        className='rounded-lg'
      >
        <VideoStage player={player} showsPlay={false}>
          <div className='absolute inset-0'>
            <Scene kind='coast' time={player.position} />
          </div>
          <div
            className='absolute inset-0'
            style={{ clipPath: `inset(0 ${hidden}% 0 0)` }}
          >
            <Scene
              kind='coast'
              time={player.position}
              className='brightness-110 contrast-75 saturate-50'
            />
          </div>
        </VideoStage>
        <div
          role='slider'
          tabIndex={0}
          aria-label='Divider between the two cuts'
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-valuetext={`${percent}% first cut`}
          className={DIVIDER}
          onKeyDown={pressKey}
          {...trackProps}
        >
          <span className={cn(NAME, 'start-3', nameToneOf(share > 0.2))}>
            First cut
          </span>
          <span className={cn(NAME, 'end-3', nameToneOf(share < 0.8))}>
            Final cut
          </span>
          <span className={LINE} style={{ left: `${share * 100}%` }}>
            <span className={GRIP}>
              <ArrowLeftRightIcon />
            </span>
          </span>
        </div>
      </VideoPlayer>
      <div className='flex items-center gap-2 pt-2'>
        <PlayButton player={player} variant='ghost' />
        <MediaSeekBar player={player} label='Seek in both cuts' />
        <MediaClock player={player} />
      </div>
    </div>
  );
}
