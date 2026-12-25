'use client';

import { BookmarkIcon } from '@/registry/ndeko/lib/icons';

import type { Picture } from './model';
import { shapesOf, SIZES } from './picture';

const TILE =
  'group bg-foreground/[0.04] focus-visible:ring-ring/40 relative block w-full cursor-pointer overflow-hidden rounded-lg outline-none focus-visible:ring-[3px] disabled:cursor-default';

function labelOf(picture: Picture) {
  if (picture.progress < 100) {
    return `Drawing ${picture.prompt}`;
  }
  return `Open ${picture.prompt}`;
}

type DrawingProps = {
  picture: Pick<Picture, 'seed' | 'recipe' | 'progress'>;
  className?: string;
};

export function Drawing({ picture, className }: DrawingProps) {
  const { width, height } = SIZES[picture.recipe.ratio];
  const shapes = shapesOf(picture.seed, picture.recipe);
  const ready = Math.floor((shapes.length * picture.progress) / 100);
  const drawn = shapes.slice(0, ready);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden='true'
      className={className}
    >
      {drawn.map((shape, index) => (
        <path
          key={index}
          d={shape.path}
          style={{ fill: shape.fill }}
          className='transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0'
        />
      ))}
    </svg>
  );
}

type PictureTileProps = {
  picture: Picture;
  onOpen: (id: number) => void;
};

export function PictureTile({ picture, onOpen }: PictureTileProps) {
  const isRunning = picture.progress < 100;

  return (
    <button
      type='button'
      aria-label={labelOf(picture)}
      data-picture={picture.id}
      disabled={isRunning}
      onClick={() => onOpen(picture.id)}
      className={TILE}
    >
      <Drawing
        picture={picture}
        className='block w-full transition-transform duration-200 ease-(--ease-out-strong) group-active:scale-[0.98] motion-reduce:transition-none'
      />
      {picture.isSaved && (
        <span className='bg-card text-primary-ink absolute end-1.5 top-1.5 flex size-6 items-center justify-center rounded-full'>
          <BookmarkIcon className='size-3.5' />
          <span className='sr-only'>In the collection</span>
        </span>
      )}
    </button>
  );
}
