'use client';

import { useState } from 'react';

import { ShuffleIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  ART_STYLE_LABELS,
  ART_STYLES,
  AvatarArt,
  type ArtOptions,
  type ArtStyle,
} from '@/registry/ndeko/ui/avatar-art';
import { Button } from '@/registry/ndeko/ui/button';
import { Input } from '@/registry/ndeko/ui/input';

import { ArtOption, CARD, ENTER } from './_parts/art-option';

const FIRST_WORDS = [
  'quiet',
  'amber',
  'north',
  'early',
  'velvet',
  'salt',
  'paper',
  'tidal',
  'clever',
];

const LAST_WORDS = [
  'otter',
  'lantern',
  'maple',
  'harbour',
  'comet',
  'thistle',
  'sparrow',
  'pebble',
];

const MOST_RECENT = 6;

const FALLBACK_SEED = 'nobody';

function seedOf(number: number) {
  const first = FIRST_WORDS[number % FIRST_WORDS.length];
  const last = LAST_WORDS[(number * 3) % LAST_WORDS.length];
  return `${first} ${last}`;
}

function artOf(seed: string, style: ArtStyle): ArtOptions {
  const typed = seed.trim();
  return { seed: typed || FALLBACK_SEED, style };
}

function remembered(recent: string[], seed: string) {
  const isBlank = seed.trim() === '';
  if (isBlank) {
    return recent;
  }
  const others = recent.filter((kept) => kept !== seed);
  return [seed, ...others].slice(0, MOST_RECENT);
}

function recentTextOf(count: number) {
  if (count === 0) {
    return 'The same words always draw the same avatar.';
  }
  return 'Before';
}

export default function AvatarGenerator01() {
  const [number, setNumber] = useState(0);
  const [seed, setSeed] = useState(seedOf(0));
  const [style, setStyle] = useState<ArtStyle>('critter');
  const [recent, setRecent] = useState<string[]>([]);

  function shuffle() {
    const next = number + 1;
    setRecent(remembered(recent, seed));
    setNumber(next);
    setSeed(seedOf(next));
  }

  return (
    <section
      aria-label='Avatar generator'
      className={cn(CARD, 'flex w-full max-w-sm flex-col gap-5 p-5')}
    >
      <div className='bg-foreground/[0.03] flex items-center justify-center rounded-lg py-8'>
        <div key={`${seed}-${style}`} className={ENTER}>
          <AvatarArt
            options={artOf(seed, style)}
            label={`Avatar of ${seed}`}
            className='size-28'
          />
        </div>
      </div>
      <div className='flex gap-2'>
        <Input
          className='min-w-0 flex-1'
          aria-label='Seed'
          placeholder='Type a name or any words'
          value={seed}
          onValueChange={setSeed}
        />
        <Button onClick={shuffle}>
          <ShuffleIcon />
          Shuffle
        </Button>
      </div>
      <div role='group' aria-label='Style' className='grid grid-cols-3 gap-1'>
        {ART_STYLES.map((choice) => (
          <ArtOption
            key={choice}
            options={artOf(seed, choice)}
            label={ART_STYLE_LABELS[choice]}
            isSelected={style === choice}
            onPick={() => setStyle(choice)}
          />
        ))}
      </div>
      <div className='flex min-h-10 items-center gap-2'>
        <span className='text-muted-foreground text-xs'>
          {recentTextOf(recent.length)}
        </span>
        {recent.map((past) => (
          <button
            key={past}
            type='button'
            className='focus-visible:ring-ring/40 cursor-pointer rounded-full transition-[scale] duration-150 outline-none focus-visible:ring-[3px] active:scale-95'
            aria-label={`Go back to ${past}`}
            onClick={() => setSeed(past)}
          >
            <AvatarArt options={artOf(past, style)} className='size-8' />
          </button>
        ))}
      </div>
    </section>
  );
}
