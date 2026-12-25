import { cn } from '@/registry/ndeko/lib/utils';
import { type MediaOptions } from '@/registry/ndeko/ui/audio-player';

import { type Cover } from './cover-art';

const CARD =
  'bg-card hairline-ring ring-border rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

type Track = {
  id: string;
  title: string;
  artist: string;
  src: string;
  // NOTE: in milliseconds.
  duration: number;
  cover: Cover;
};

const LOW_TIDE: Track = {
  id: 'low-tide',
  title: 'Low tide',
  artist: 'Marlow Quay',
  src: '/audio/low-tide.m4a',
  duration: 212_000,
  cover: 'horizon',
};

const PAPER_LANTERNS: Track = {
  id: 'paper-lanterns',
  title: 'Paper lanterns',
  artist: 'Ines Okafor',
  src: '/audio/paper-lanterns.m4a',
  duration: 179_000,
  cover: 'rings',
};

const SALT_ROAD: Track = {
  id: 'salt-road',
  title: 'Salt road',
  artist: 'The Quiet Sums',
  src: '/audio/salt-road.m4a',
  duration: 246_000,
  cover: 'dunes',
};

const HARBOUR_LIGHT: Track = {
  id: 'harbour-light',
  title: 'Harbour light',
  artist: 'Marlow Quay',
  src: '/audio/harbour-light.m4a',
  duration: 198_000,
  cover: 'harbour',
};

const SEVEN_CHIMNEYS: Track = {
  id: 'seven-chimneys',
  title: 'Seven chimneys',
  artist: 'Tomas Verrill',
  src: '/audio/seven-chimneys.m4a',
  duration: 170_000,
  cover: 'columns',
};

const ORCHARD_IN_MARCH: Track = {
  id: 'orchard-in-march',
  title: 'Orchard in March',
  artist: 'Ines Okafor',
  src: '/audio/orchard-in-march.m4a',
  duration: 172_000,
  cover: 'orchard',
};

const TRACKS: readonly Track[] = [
  LOW_TIDE,
  PAPER_LANTERNS,
  SALT_ROAD,
  HARBOUR_LIGHT,
  SEVEN_CHIMNEYS,
  ORCHARD_IN_MARCH,
];

function optionsOf(track: Track): MediaOptions {
  return { src: track.src, duration: track.duration, canBeSilent: true };
}

type TrackLabelProps = {
  track: Track;
  className?: string;
};

function TrackLabel({ track, className }: TrackLabelProps) {
  return (
    <div className={cn('min-w-0 text-start', className)}>
      <p className='truncate text-sm font-medium'>{track.title}</p>
      <p className='text-muted-foreground truncate text-xs'>{track.artist}</p>
    </div>
  );
}

export {
  CARD,
  HARBOUR_LIGHT,
  LOW_TIDE,
  optionsOf,
  ORCHARD_IN_MARCH,
  PAPER_LANTERNS,
  SALT_ROAD,
  SEVEN_CHIMNEYS,
  TrackLabel,
  TRACKS,
  type Track,
};
