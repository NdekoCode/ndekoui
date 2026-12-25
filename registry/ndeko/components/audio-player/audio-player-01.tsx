'use client';

import { cn } from '@/registry/ndeko/lib/utils';
import {
  AudioPlayer,
  MediaClock,
  MediaControls,
  MediaFailure,
  MediaSeekBar,
  MuteButton,
  PlayButton,
  SkipButton,
  useMediaPlayer,
} from '@/registry/ndeko/ui/audio-player';

import { CoverArt } from './_parts/cover-art';
import { CARD, LOW_TIDE, optionsOf, TrackLabel } from './_parts/tracks';

export default function AudioPlayer01() {
  const player = useMediaPlayer(optionsOf(LOW_TIDE));

  return (
    <AudioPlayer
      player={player}
      label='Low tide by Marlow Quay'
      className={cn(CARD, 'flex w-full max-w-sm flex-col gap-2 p-3')}
    >
      <MediaControls className='flex flex-col gap-2'>
        <div className='flex items-center gap-3'>
          <CoverArt cover={LOW_TIDE.cover} className='size-14' />
          <TrackLabel track={LOW_TIDE} className='flex-1' />
          <PlayButton player={player} />
        </div>
        <MediaSeekBar player={player} label='Seek in Low tide' />
        <div className='flex items-center gap-1'>
          <MediaClock player={player} reading='elapsed' className='w-10' />
          <div className='mx-auto flex items-center gap-1'>
            <SkipButton player={player} distance={-10_000} />
            <MuteButton player={player} />
            <SkipButton player={player} />
          </div>
          <MediaClock
            player={player}
            reading='remaining'
            className='w-10 text-end'
          />
        </div>
      </MediaControls>
      <MediaFailure player={player} />
    </AudioPlayer>
  );
}
