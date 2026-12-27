'use client';

import { noiseAt } from '@/registry/ndeko/lib/speech-envelope';
import { cn } from '@/registry/ndeko/lib/utils';
import { shareOf, useSeekSlider } from '@/registry/ndeko/ui/media-scrubber';

const FLOOR = 0.12;

const PHRASE_BARS = 7;

const WAVE =
  'group/waveform text-primary focus-visible:ring-ring/25 flex h-10 w-full cursor-pointer touch-none items-center justify-between gap-px rounded-md outline-none select-none focus-visible:ring-[3px] sm:gap-0.5';

const BAR =
  'max-w-1 min-w-px flex-1 rounded-full bg-current transition-opacity duration-150 motion-reduce:transition-none';

const PLAYED_BAR = 'opacity-100';

const HOVERED_BAR = 'opacity-50';

const WAITING_BAR = 'opacity-25';

function sampleAt(index: number, seed: number) {
  const phraseIndex = Math.floor(index / PHRASE_BARS);
  const phrase = noiseAt(phraseIndex, seed + 1);
  const grain = noiseAt(index, seed);
  const shape = 0.35 + phrase * 0.65;
  const level = (0.3 + grain * 0.7) * shape;
  return Math.max(FLOOR, level);
}

// NOTE: drawn levels between 0 and 1 for a sound that was not analysed: the same seed always gives the same wave.
function sketchedSamples(count: number, seed: number) {
  return Array.from({ length: count }, (_, index) => sampleAt(index, seed));
}

function barStyleOf(sample: number) {
  const level = Math.min(1, Math.max(FLOOR, sample));
  const percent = level * 100;
  return { height: `${percent.toFixed(2)}%` };
}

function barToneOf(index: number, played: number, hovered: number) {
  if (index < played) {
    return PLAYED_BAR;
  }
  if (index < hovered) {
    return HOVERED_BAR;
  }
  return WAITING_BAR;
}

type WaveformProps = {
  samples: readonly number[];
  // NOTE: every time is in milliseconds.
  position: number;
  duration: number;
  onSeek: (target: number) => void;
  label?: string;
  className?: string;
};

function Waveform({
  samples,
  position,
  duration,
  onSeek,
  label = 'Seek',
  className,
}: WaveformProps) {
  const { hoveredShare = 0, sliderProps } = useSeekSlider({
    position,
    duration,
    label,
    onSeek,
  });
  const count = samples.length;
  const share = shareOf(position, duration);
  const played = Math.round(share * count);
  const hovered = Math.round(hoveredShare * count);

  return (
    <div data-slot='waveform' className={cn(WAVE, className)} {...sliderProps}>
      {samples.map((sample, index) => (
        <span
          key={index}
          className={cn(BAR, barToneOf(index, played, hovered))}
          style={barStyleOf(sample)}
        />
      ))}
    </div>
  );
}

export { sketchedSamples, Waveform, type WaveformProps };
