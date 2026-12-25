'use client';

import { RepeatIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  AudioPlayer,
  MediaClock,
  MediaControls,
  PlayButton,
  SpeedButton,
  useMediaPlayer,
  VolumeControl,
} from '@/registry/ndeko/ui/audio-player';
import { Toggle } from '@/registry/ndeko/ui/toggle';
import { sketchedSamples, Waveform } from '@/registry/ndeko/ui/waveform';

import { CARD, optionsOf, SALT_ROAD, TrackLabel } from './_parts/tracks';

const SAMPLES = sketchedSamples(96, 4);

export default function AudioPlayer02() {
  const player = useMediaPlayer(optionsOf(SALT_ROAD));

  return (
    <AudioPlayer
      player={player}
      label='Salt road by The Quiet Sums'
      className={cn(CARD, '@container w-full max-w-2xl p-4')}
    >
      <MediaControls className='flex flex-col gap-3'>
        <div className='flex items-center gap-3'>
          <PlayButton player={player} />
          <TrackLabel track={SALT_ROAD} className='flex-1' />
          <MediaClock player={player} />
        </div>
        <Waveform
          samples={SAMPLES}
          position={player.position}
          duration={player.duration}
          onSeek={player.seek}
          label='Seek in Salt road'
          className='h-16'
        />
        <div className='flex items-center gap-1'>
          <Toggle
            size='sm'
            pressed={player.isLooping}
            onPressedChange={(next) => player.setLooping(next)}
            aria-label='Repeat this track'
            title='Repeat this track'
          >
            <RepeatIcon />
          </Toggle>
          <SpeedButton player={player} />
          <VolumeControl player={player} className='ms-auto' />
        </div>
      </MediaControls>
    </AudioPlayer>
  );
}
