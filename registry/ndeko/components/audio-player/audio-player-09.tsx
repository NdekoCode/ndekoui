'use client';

import { useId, useState } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import {
  AudioPlayer,
  MediaClock,
  MediaControls,
  PlayButton,
  useMediaPlayer,
  type MediaOptions,
} from '@/registry/ndeko/ui/audio-player';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';
import { Switch } from '@/registry/ndeko/ui/switch';
import { sketchedSamples, Waveform } from '@/registry/ndeko/ui/waveform';

import { CARD } from './_parts/tracks';

type Mix = 'before' | 'after';

const MIXES: readonly Segment<Mix>[] = [
  { value: 'before', label: 'Before' },
  { value: 'after', label: 'After' },
];

const SOUNDS: Record<Mix, string> = {
  before: '/audio/paper-lanterns-before.m4a',
  after: '/audio/paper-lanterns-after.m4a',
};

const ROUGH_LEVEL = 0.55;

const FULL_VOLUME = 100;

const QUIETER_VOLUME = 69;

const AFTER_SAMPLES = sketchedSamples(80, 11);

const MATCHED_SAMPLES = AFTER_SAMPLES.map(Math.sqrt);

const QUIETER_SAMPLES = AFTER_SAMPLES.map((sample) => sample * ROUGH_LEVEL);

const MIX =
  'flex items-center gap-3 rounded-lg p-2 transition-[background-color,color] duration-200';

const HEARD_MIX = 'bg-foreground/[0.04]';

const SILENT_MIX = 'text-muted-foreground [&>[role=slider]]:opacity-50';

function optionsOf(mix: Mix): MediaOptions {
  return { src: SOUNDS[mix], duration: 96_000, canBeSilent: true };
}

function volumeOf(mix: Mix, isMatched: boolean) {
  const isQuieter = mix === 'before' && !isMatched;
  if (isQuieter) {
    return QUIETER_VOLUME;
  }
  return FULL_VOLUME;
}

function samplesOf(mix: Mix, isMatched: boolean) {
  if (mix === 'after') {
    return AFTER_SAMPLES;
  }
  if (isMatched) {
    return MATCHED_SAMPLES;
  }
  return QUIETER_SAMPLES;
}

function mixClassOf(isHeard: boolean) {
  if (isHeard) {
    return HEARD_MIX;
  }
  return SILENT_MIX;
}

function levelWordsOf(isMatched: boolean) {
  if (isMatched) {
    return 'Both mixes play at the same loudness';
  }
  return 'After plays 3.2 dB louder';
}

export default function AudioPlayer09() {
  const switchId = useId();
  const player = useMediaPlayer(optionsOf('before'));
  const [heard, setHeard] = useState<Mix>('before');
  const [isMatched, setIsMatched] = useState(true);

  function chooseMix(mix: Mix) {
    const { isPlaying, position } = player.peek();
    setHeard(mix);
    // NOTE: a paused player must not start by itself once the other mix has loaded.
    if (!isPlaying) {
      player.pause();
    }
    player.load({ ...optionsOf(mix), position });
    player.setVolume(volumeOf(mix, isMatched));
  }

  function matchLoudness(next: boolean) {
    setIsMatched(next);
    player.setVolume(volumeOf(heard, next));
  }

  return (
    <div className={cn(CARD, 'w-full max-w-xl p-4')}>
      <AudioPlayer
        player={player}
        label='Compare two mixes of Paper lanterns'
        className='rounded-lg'
      >
        <MediaControls className='flex flex-col gap-3'>
          <div className='flex flex-wrap items-center gap-3'>
            <PlayButton player={player} />
            <div className='min-w-0 flex-1'>
              <h3 className='truncate text-sm font-medium'>Paper lanterns</h3>
              <MediaClock player={player} />
            </div>
            <Segments
              value={heard}
              segments={MIXES}
              onValueChange={chooseMix}
              label='Mix you hear'
            />
          </div>
          {MIXES.map((mix) => (
            <div
              key={mix.value}
              className={cn(MIX, mixClassOf(heard === mix.value))}
            >
              <span className='w-11 shrink-0 text-xs font-medium'>
                {mix.label}
              </span>
              <Waveform
                samples={samplesOf(mix.value, isMatched)}
                position={player.position}
                duration={player.duration}
                onSeek={player.seek}
                label={`Seek in the ${mix.value} mix`}
              />
            </div>
          ))}
        </MediaControls>
      </AudioPlayer>
      <div className='mt-3 flex items-center gap-3 px-2'>
        <label htmlFor={switchId} className='min-w-0 flex-1'>
          <span className='block text-[13px] font-medium'>Match loudness</span>
          <span className='text-muted-foreground block text-xs'>
            {levelWordsOf(isMatched)}
          </span>
        </label>
        <Switch
          id={switchId}
          checked={isMatched}
          onCheckedChange={(next) => matchLoudness(next)}
        />
      </div>
    </div>
  );
}
