'use client';

import { useEffect, useRef, useState } from 'react';

import { ChevronDownIcon, ChevronUpIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  AudioPlayer,
  MediaClock,
  MediaControls,
  MediaSeekBar,
  PlayButton,
  VolumeControl,
} from '@/registry/ndeko/ui/audio-player';
import { Button } from '@/registry/ndeko/ui/button';
import { shareOf } from '@/registry/ndeko/ui/media-scrubber';

import { CoverArt } from './_parts/cover-art';
import { Transport, usePlaylist } from './_parts/playlist';
import { TrackRow } from './_parts/track-row';
import { CARD, PAPER_LANTERNS, TrackLabel, TRACKS } from './_parts/tracks';

const DOCK =
  'surface-raised absolute inset-x-2 bottom-2 overflow-hidden rounded-lg transition-[opacity,translate] duration-200 ease-(--ease-out-strong) motion-reduce:transition-none';

const DOCK_AWAY = 'translate-y-2 opacity-0';

const DOCK_BUTTON =
  'focus-visible:ring-ring/25 flex min-w-0 flex-1 items-center gap-2.5 rounded-md outline-none focus-visible:ring-[3px]';

const SHEET =
  'bg-card outline-none absolute inset-0 flex flex-col gap-4 p-4 transition-[translate,opacity] duration-200 ease-(--ease-out-strong) motion-reduce:transition-none';

const SHEET_AWAY = 'translate-y-full opacity-0';

export default function AudioPlayer04() {
  const playlist = usePlaylist(TRACKS, PAPER_LANTERNS);
  const { player, track } = playlist;
  const [isOpen, setIsOpen] = useState(false);
  const wasOpenRef = useRef(false);
  const openerRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const progress = shareOf(player.position, player.duration);

  useEffect(() => {
    const hasChanged = isOpen !== wasOpenRef.current;
    if (!hasChanged) {
      return;
    }
    wasOpenRef.current = isOpen;
    // NOTE: the sheet is still below the frame, and scrolling to it would shift the list.
    if (isOpen) {
      sheetRef.current?.focus({ preventScroll: true });
      return;
    }
    openerRef.current?.focus({ preventScroll: true });
  }, [isOpen]);

  function closeOnEscape(event: React.KeyboardEvent) {
    if (event.key === 'Escape') {
      setIsOpen(false);
    }
  }

  return (
    <AudioPlayer
      player={player}
      label='Evening list'
      className={cn(CARD, 'relative h-[27rem] w-full max-w-sm overflow-hidden')}
    >
      <MediaControls className='h-full'>
        <div className='h-full overflow-y-auto p-2 pb-20' inert={isOpen}>
          <h3 className='px-2 py-2 text-sm font-medium'>Evening list</h3>
          <ol className='flex flex-col gap-0.5'>
            {TRACKS.map((item, index) => (
              <li key={item.id}>
                <TrackRow playlist={playlist} track={item} number={index + 1} />
              </li>
            ))}
          </ol>
        </div>
        <div className={cn(DOCK, isOpen && DOCK_AWAY)} inert={isOpen}>
          <div className='flex items-center gap-2 p-2'>
            <button
              ref={openerRef}
              type='button'
              className={DOCK_BUTTON}
              aria-label={`Open the player, ${track.title}`}
              aria-expanded={isOpen}
              onClick={() => setIsOpen(true)}
            >
              <CoverArt cover={track.cover} className='size-9' />
              <TrackLabel track={track} className='flex-1' />
              <ChevronUpIcon className='text-muted-foreground size-4 shrink-0' />
            </button>
            <PlayButton player={player} variant='ghost' />
          </div>
          <span
            className='bg-primary absolute inset-x-0 bottom-0 h-0.5 origin-left'
            style={{ transform: `scaleX(${progress})` }}
          />
        </div>
        <div
          ref={sheetRef}
          className={cn(SHEET, !isOpen && SHEET_AWAY)}
          inert={!isOpen}
          tabIndex={-1}
          onKeyDown={closeOnEscape}
        >
          <div className='flex items-center justify-between'>
            <p className='text-muted-foreground text-xs'>Evening list</p>
            <Button
              variant='ghost'
              size='icon'
              aria-label='Close the player'
              title='Close the player'
              onClick={() => setIsOpen(false)}
            >
              <ChevronDownIcon />
            </Button>
          </div>
          <CoverArt cover={track.cover} className='mx-auto w-44 rounded-lg' />
          <TrackLabel track={track} className='text-center' />
          <div>
            <MediaSeekBar player={player} label={`Seek in ${track.title}`} />
            <div className='flex justify-between'>
              <MediaClock player={player} reading='elapsed' />
              <MediaClock player={player} reading='remaining' />
            </div>
          </div>
          <div className='flex items-center justify-between'>
            <Transport playlist={playlist} />
            <VolumeControl player={player} />
          </div>
        </div>
      </MediaControls>
    </AudioPlayer>
  );
}
