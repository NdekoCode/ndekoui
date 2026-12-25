'use client';

import { useState } from 'react';

import { DiceIcon, LockIcon, UnlockIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { Input } from '@/registry/ndeko/ui/input';
import { Label } from '@/registry/ndeko/ui/label';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import { Skeleton } from '@/registry/ndeko/ui/skeleton';

import { HINT, PanelCard, useSteps } from './_parts/panel';
import { Picture } from './_parts/picture';

const TILE_MS = 380;

const TILES = [0, 1, 2, 3];

const START_SEED = 4_821;

const SEED_CEILING = 10_000;

const TILE =
  'group focus-visible:ring-ring/25 relative block w-full overflow-hidden rounded-lg outline-none transition-[scale,box-shadow] duration-150 focus-visible:ring-[3px] active:scale-[0.98] motion-reduce:active:scale-100';

function nextSeedOf(seed: number) {
  const mixed = seed * 7_919 + 4_271;
  return mixed % SEED_CEILING;
}

function tileSeedOf(seed: number, tile: number) {
  return (seed + tile * 37) % SEED_CEILING;
}

function seedFrom(text: string) {
  const isWhole = /^\s*\+?\d+\s*$/.test(text);
  const seed = Number(text);
  const isAllowed = isWhole && seed < SEED_CEILING;
  if (!isAllowed) {
    return null;
  }
  return seed;
}

function tileLabelOf(tile: number, seed: number) {
  return `Variation ${tile + 1}, seed ${tileSeedOf(seed, tile)}`;
}

function noticeOf(shown: number) {
  if (shown < TILES.length) {
    return `Drawing ${shown + 1} of ${TILES.length}`;
  }
  return `${TILES.length} variations are ready`;
}

function lockLabelOf(isLocked: boolean) {
  if (isLocked) {
    return 'Unlock the seed';
  }
  return 'Lock the seed';
}

function lockHintOf(isLocked: boolean) {
  if (isLocked) {
    return 'The seed is locked: the same prompt gives the same four pictures.';
  }
  return 'Each run picks a new seed. Lock it to get the same pictures again.';
}

export default function AiStudio07() {
  const [prompt, setPrompt] = useState(
    'Quiet hills under a low sun, flat paper shapes'
  );
  const [seed, setSeed] = useState(START_SEED);
  const [seedText, setSeedText] = useState(String(START_SEED));
  const [isLocked, setIsLocked] = useState(false);
  const [shown, setShown] = useState(TILES.length);
  const [isRunning, setIsRunning] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const typedSeed = seedFrom(seedText);
  const hasSeed = typedSeed !== null;
  const hasPrompt = prompt.trim() !== '';
  const isFilled = hasPrompt && hasSeed;
  const canRun = isFilled && !isRunning;

  useSteps(isRunning, TILE_MS, () => {
    const next = shown + 1;
    setShown(next);
    if (next >= TILES.length) {
      setIsRunning(false);
    }
  });

  function drawFrom(next: number) {
    setSeed(next);
    setSeedText(String(next));
    setPicked(null);
    setShown(0);
    setIsRunning(true);
  }

  function generate(event: React.FormEvent) {
    event.preventDefault();
    if (typedSeed === null || !canRun) {
      return;
    }
    const isEdited = typedSeed !== seed;
    const keepsSeed = isLocked || isEdited;
    if (keepsSeed) {
      drawFrom(typedSeed);
      return;
    }
    drawFrom(nextSeedOf(typedSeed));
  }

  function vary() {
    if (picked === null) {
      return;
    }
    drawFrom(tileSeedOf(seed, picked));
  }

  return (
    <PanelCard
      className='max-w-2xl'
      title='Picture variations'
      note='Pictures are drawn from the seed in this demo. The prompt changes nothing.'
    >
      <form className='flex flex-col gap-3' onSubmit={generate}>
        <div className='flex flex-wrap items-end gap-2'>
          <Label className='min-w-0 flex-[1_1_16rem] flex-col items-stretch gap-1.5'>
            Prompt
            <Input
              value={prompt}
              className='font-normal'
              placeholder='Describe the picture'
              onValueChange={setPrompt}
            />
          </Label>
          <Label className='w-24 flex-col items-stretch gap-1.5'>
            Seed
            <Input
              value={seedText}
              className='font-normal tabular-nums'
              inputMode='numeric'
              aria-invalid={!hasSeed}
              onValueChange={setSeedText}
            />
          </Label>
          <Button
            type='button'
            variant='outline'
            size='icon'
            aria-label={lockLabelOf(isLocked)}
            aria-pressed={isLocked}
            onClick={() => setIsLocked(!isLocked)}
          >
            {isLocked && <LockIcon />}
            {!isLocked && <UnlockIcon />}
          </Button>
          <Button type='submit' disabled={!canRun} focusableWhenDisabled>
            Generate
          </Button>
        </div>
        <p className={HINT}>
          {hasSeed && lockHintOf(isLocked)}
          {!hasSeed && (
            <span className='text-destructive-ink'>
              The seed is a number from 0 to 9999.
            </span>
          )}
        </p>
      </form>
      <div className='grid grid-cols-2 gap-2'>
        {TILES.map((tile) => {
          const isPicked = tile === picked;
          if (tile >= shown) {
            return (
              <Skeleton key={tile} className='aspect-[4/3] w-full rounded-lg' />
            );
          }
          return (
            <button
              key={tile}
              type='button'
              aria-pressed={isPicked}
              className={cn(TILE, isPicked && 'ring-primary ring-2')}
              onClick={() => setPicked(tile)}
            >
              <Picture
                seed={tileSeedOf(seed, tile)}
                label={tileLabelOf(tile, seed)}
                className='transition-opacity duration-300 starting:opacity-0'
              />
            </button>
          );
        })}
      </div>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <p className='text-[13px]'>
          {picked !== null && tileLabelOf(picked, seed)}
          {picked === null && (
            <span className='text-muted-foreground'>
              Pick a picture to go further with it.
            </span>
          )}
        </p>
        <Button variant='outline' disabled={picked === null} onClick={vary}>
          <DiceIcon />
          Four more like this
        </Button>
      </div>
      <LiveRegion message={noticeOf(shown)} />
    </PanelCard>
  );
}
