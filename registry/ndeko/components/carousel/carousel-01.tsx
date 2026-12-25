'use client';

import { useState } from 'react';

import { HeartIcon } from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import {
  Carousel,
  CarouselArrows,
  CarouselContent,
  CarouselCount,
  CarouselDots,
  CarouselItem,
} from '@/registry/ndeko/ui/carousel';
import { MeshTile } from '@/registry/ndeko/ui/mesh-tile';

const CARD =
  'bg-card hairline-ring ring-border w-full min-w-0 max-w-sm overflow-hidden rounded-xl p-1.5 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const CAPTION =
  'bg-card/90 absolute start-2 bottom-2 max-w-[calc(100%-1rem)] truncate rounded-md px-2 py-1 text-xs font-medium';

const ROOMS = [
  { caption: 'Living room, facing the lake', seed: 'attic living' },
  { caption: 'Kitchen with the old stove', seed: 'attic kitchen' },
  { caption: 'Bedroom under the roof', seed: 'attic bedroom' },
  { caption: 'Bathroom, round mirror', seed: 'attic bath' },
  { caption: 'Terrace, evening sun', seed: 'attic terrace' },
];

const NIGHTLY = 95;

function saveLabelOf(isSaved: boolean) {
  if (isSaved) {
    return 'Remove from saved stays';
  }
  return 'Save this stay';
}

function heartClassOf(isSaved: boolean) {
  if (isSaved) {
    return 'fill-current text-destructive-ink scale-110 transition-[scale] duration-150';
  }
  return 'transition-[scale] duration-150';
}

function nightsTextOf(nights: number) {
  const total = nights * NIGHTLY;
  if (nights === 1) {
    return `1 night, $${total}`;
  }
  return `${nights} nights, $${total}`;
}

export default function Carousel01() {
  const [isSaved, setIsSaved] = useState(false);
  const [nights, setNights] = useState(2);

  return (
    <article aria-label='Copper Attic' className={CARD}>
      <Carousel aria-label='Photos of Copper Attic' className='rounded-lg'>
        <CarouselContent>
          {ROOMS.map(({ caption, seed }) => (
            <CarouselItem key={seed} className='relative'>
              <MeshTile
                seed={seed}
                className='aspect-[4/3] h-auto w-full rounded-lg'
              />
              <p className={CAPTION}>{caption}</p>
            </CarouselItem>
          ))}
        </CarouselContent>
        <div className='flex h-10 items-center justify-between gap-2 px-1.5 pt-1.5'>
          <CarouselDots />
          <div className='flex items-center gap-2'>
            <CarouselCount className='text-muted-foreground text-xs tabular-nums' />
            <CarouselArrows />
          </div>
        </div>
      </Carousel>
      <div className='flex flex-col gap-3 p-2.5'>
        <div className='flex items-start justify-between gap-3'>
          <div className='min-w-0'>
            <h3 className='truncate text-sm font-medium'>Copper Attic</h3>
            <p className='text-muted-foreground text-xs'>
              Vellin Lake, sleeps 3
            </p>
          </div>
          <Button
            variant='ghost'
            size='icon'
            aria-pressed={isSaved}
            aria-label={saveLabelOf(isSaved)}
            onClick={() => setIsSaved(!isSaved)}
          >
            <HeartIcon className={heartClassOf(isSaved)} />
          </Button>
        </div>
        <div className='flex items-center justify-between gap-2'>
          <p
            aria-live='polite'
            className='text-[13px] font-medium tabular-nums'
          >
            {nightsTextOf(nights)}
          </p>
          <div className='flex gap-1'>
            <Button
              variant='outline'
              disabled={nights === 1}
              onClick={() => setNights(nights - 1)}
            >
              One night less
            </Button>
            <Button
              variant='outline'
              disabled={nights === 14}
              onClick={() => setNights(nights + 1)}
            >
              One more
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}
