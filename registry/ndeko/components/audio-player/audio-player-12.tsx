'use client';

import { useId, useState } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import {
  AudioPlayer,
  MediaControls,
  PlayButton,
  useMediaPlayer,
} from '@/registry/ndeko/ui/audio-player';
import { LevelBars } from '@/registry/ndeko/ui/level-bars';
import { Segments } from '@/registry/ndeko/ui/segments';
import { Slider } from '@/registry/ndeko/ui/slider';
import { Switch } from '@/registry/ndeko/ui/switch';

import { CoverArt } from './_parts/cover-art';
import { useEqualiser } from './_parts/equaliser';
import { CARD, optionsOf, ORCHARD_IN_MARCH, TrackLabel } from './_parts/tracks';

const RANGE = 12;

type Gains = readonly number[];

const BANDS = [
  { short: '60', spoken: '60 hertz' },
  { short: '250', spoken: '250 hertz' },
  { short: '1k', spoken: '1 kilohertz' },
  { short: '4k', spoken: '4 kilohertz' },
  { short: '8k', spoken: '8 kilohertz' },
  { short: '16k', spoken: '16 kilohertz' },
];

const FREQUENCIES = [60, 250, 1_000, 4_000, 8_000, 16_000];

const FLAT: Gains = [0, 0, 0, 0, 0, 0];

const WARM: Gains = [5, 4, 1, -1, -2, -3];

const PRESETS = new Map<string, Gains>([
  ['Flat', FLAT],
  ['Warm', WARM],
  ['Voice', [-5, -1, 4, 5, 1, -2]],
  ['Bright', [-1, -1, 0, 3, 5, 6]],
]);

const PRESET_NAMES = [...PRESETS.keys()];

const PRESET_SEGMENTS = PRESET_NAMES.map((name) => ({
  value: name,
  label: name,
}));

const BOARD =
  'bg-foreground/[0.04] grid grid-cols-6 gap-1 rounded-lg px-2 py-3 transition-opacity duration-200';

function isSameGains(first: Gains, second: Gains | undefined) {
  return first.every((gain, index) => gain === second?.[index]);
}

function presetNameOf(gains: Gains) {
  const name = PRESET_NAMES.find((candidate) =>
    isSameGains(gains, PRESETS.get(candidate))
  );
  return name ?? '';
}

function gainTextOf(gain: number) {
  if (gain > 0) {
    return `+${gain}`;
  }
  return String(gain);
}

function statusOf(isOn: boolean, presetName: string) {
  if (!isOn) {
    return 'Off, the track plays as it was mixed';
  }
  if (presetName === '') {
    return 'Your own setting';
  }
  return 'Preset';
}

function heardGainsOf(isOn: boolean, gains: Gains) {
  if (isOn) {
    return gains;
  }
  return FLAT;
}

function boardToneOf(isOn: boolean) {
  if (isOn) {
    return 'opacity-100';
  }
  return 'opacity-60';
}

export default function AudioPlayer12() {
  const switchId = useId();
  const player = useMediaPlayer(optionsOf(ORCHARD_IN_MARCH));
  const [gains, setGains] = useState(WARM);
  const [isOn, setIsOn] = useState(true);
  const presetName = presetNameOf(gains);
  const rootRef = useEqualiser({
    isPlaying: player.isPlaying,
    frequencies: FREQUENCIES,
    gains: heardGainsOf(isOn, gains),
  });

  function choosePreset(name: string) {
    setGains(PRESETS.get(name) ?? FLAT);
    setIsOn(true);
  }

  function changeGain(index: number, next: number | readonly number[]) {
    if (typeof next === 'number') {
      setGains(gains.with(index, next));
    }
  }

  return (
    <div
      ref={rootRef}
      data-equaliser=''
      className={cn(CARD, 'flex w-full max-w-md flex-col gap-4 p-4')}
    >
      <AudioPlayer
        player={player}
        label='Orchard in March by Ines Okafor'
        className='rounded-lg'
      >
        <MediaControls className='flex items-center gap-3'>
          <CoverArt cover={ORCHARD_IN_MARCH.cover} className='size-12' />
          <TrackLabel track={ORCHARD_IN_MARCH} className='flex-1' />
          <LevelBars isActive={player.isPlaying} count={5} />
          <PlayButton player={player} />
        </MediaControls>
      </AudioPlayer>
      <div className='flex items-center gap-3'>
        <label htmlFor={switchId} className='min-w-0 flex-1'>
          <span className='block text-[13px] font-medium'>Equaliser</span>
          <span className='text-muted-foreground block text-xs'>
            {statusOf(isOn, presetName)}
          </span>
        </label>
        <Switch
          id={switchId}
          checked={isOn}
          onCheckedChange={(next) => setIsOn(next)}
        />
      </div>
      <Segments
        value={presetName}
        segments={PRESET_SEGMENTS}
        onValueChange={choosePreset}
        label='Preset'
      />
      <div className={cn(BOARD, boardToneOf(isOn))}>
        {BANDS.map((band, index) => (
          <div key={band.short} className='flex flex-col items-center gap-1.5'>
            <span className='text-xs font-medium tabular-nums'>
              {gainTextOf(gains[index])}
            </span>
            <div className='flex h-40 justify-center'>
              <Slider
                orientation='vertical'
                min={-RANGE}
                max={RANGE}
                largeStep={3}
                value={gains[index]}
                disabled={!isOn}
                thumbLabels={[`Gain at ${band.spoken}`]}
                onValueChange={(next) => changeGain(index, next)}
              />
            </div>
            <span className='text-muted-foreground text-xs tabular-nums'>
              {band.short}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
