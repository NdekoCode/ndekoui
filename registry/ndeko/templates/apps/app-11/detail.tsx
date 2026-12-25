'use client';

import { useEffect, useRef } from 'react';

import {
  ArrowLeftIcon,
  BookmarkIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';

import {
  canVary,
  close,
  makeVariations,
  openPictureOf,
  removeOpen,
  reuse,
  step,
  toggleSaved,
  type Picture,
  type StudioProps,
} from './model';
import { PALETTES } from './picture';
import { Drawing } from './picture-view';

const KEY_STEPS: Record<string, number | undefined> = {
  ArrowRight: 1,
  ArrowLeft: -1,
};

function saveLabelOf(isSaved: boolean) {
  if (isSaved) {
    return 'Saved, remove';
  }
  return 'Save to collection';
}

type FactProps = {
  label: string;
  value: string | number;
};

function Fact({ label, value }: FactProps) {
  return (
    <div className='flex justify-between gap-3 text-[13px]'>
      <dt className='text-muted-foreground'>{label}</dt>
      <dd className='font-medium tabular-nums'>{value}</dd>
    </div>
  );
}

function Detail({
  picture,
  studio,
  setStudio,
}: StudioProps & { picture: Picture }) {
  const { recipe, isSaved } = picture;

  return (
    <div className='flex flex-col gap-4'>
      <div className='flex items-center gap-1'>
        <Button
          variant='ghost'
          onClick={() => setStudio(close)}
          className='-ms-2 me-auto'
        >
          <ArrowLeftIcon />
          Back
        </Button>
        <Button
          variant='ghost'
          size='icon'
          aria-label='Previous picture'
          onClick={() => setStudio((current) => step(current, -1))}
        >
          <ChevronLeftIcon />
        </Button>
        <Button
          variant='ghost'
          size='icon'
          aria-label='Next picture'
          onClick={() => setStudio((current) => step(current, 1))}
        >
          <ChevronRightIcon />
        </Button>
      </div>
      <div className='grid items-start gap-6 @3xl:grid-cols-[minmax(0,1fr)_17rem]'>
        <Drawing
          picture={picture}
          className='block max-h-[65dvh] max-w-full rounded-xl'
        />
        <div className='flex flex-col gap-5'>
          <h2 className='text-base font-semibold text-pretty'>
            {picture.prompt}
          </h2>
          <dl className='bg-foreground/[0.03] flex flex-col gap-2 rounded-lg p-3'>
            <Fact label='Style' value={recipe.style} />
            <Fact label='Palette' value={PALETTES[recipe.palette].name} />
            <Fact label='Shape' value={recipe.ratio} />
            <Fact label='Detail' value={recipe.detail} />
            <Fact label='Seed' value={picture.seed} />
          </dl>
          <div className='flex flex-col gap-2'>
            <Button
              disabled={!canVary(studio)}
              onClick={() => setStudio(makeVariations)}
            >
              Make 4 variations
            </Button>
            <Button
              variant='outline'
              aria-pressed={isSaved}
              onClick={() =>
                setStudio((current) => toggleSaved(current, picture))
              }
            >
              <BookmarkIcon />
              {saveLabelOf(isSaved)}
            </Button>
            <Button variant='outline' onClick={() => setStudio(reuse)}>
              Reuse prompt and settings
            </Button>
            <Button
              variant='ghost'
              onClick={() => setStudio(removeOpen)}
              className='text-destructive-ink'
            >
              Delete picture
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Viewer({ studio, setStudio }: StudioProps) {
  const ref = useRef<HTMLElement>(null);
  const picture = openPictureOf(studio);

  useEffect(() => {
    ref.current?.focus();
  }, []);

  function walk(event: React.KeyboardEvent<HTMLElement>) {
    const distance = KEY_STEPS[event.key];
    if (distance) {
      setStudio((current) => step(current, distance));
    }
  }

  return (
    <section
      ref={ref}
      aria-label='Picture'
      tabIndex={-1}
      onKeyDown={walk}
      className='outline-none'
    >
      {picture && (
        <Detail picture={picture} studio={studio} setStudio={setStudio} />
      )}
    </section>
  );
}
