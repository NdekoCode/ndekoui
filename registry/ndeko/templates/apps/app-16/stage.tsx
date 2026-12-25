'use client';

import {
  BookmarkIcon,
  DiceIcon,
  RedoIcon,
  UndoIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { AvatarArt, type ArtOptions } from '@/registry/ndeko/ui/avatar-art';
import { Button } from '@/registry/ndeko/ui/button';

import {
  greetingOf,
  isKept,
  keepLabelOf,
  withKept,
  withRedo,
  withRoll,
  withUndo,
  type StudioProps,
} from './model';

const LAYER =
  'col-start-1 row-start-1 size-full transition-[opacity,scale] duration-200 ease-(--ease-out-strong) starting:scale-95 starting:opacity-0 motion-reduce:transition-none';

function InUse({ art }: { art: ArtOptions }) {
  return (
    <div className='hidden items-center gap-6 @3xl:flex'>
      <AvatarArt options={art} className='size-14' />
      <AvatarArt options={art} className='size-9' />
      <AvatarArt options={art} className='size-6' />
      <div className='flex items-end gap-2'>
        <AvatarArt options={art} className='size-7' />
        <p className='bg-card hairline-ring ring-border max-w-48 truncate rounded-xl px-3 py-1.5 text-[13px]'>
          {greetingOf(art.seed)}
        </p>
      </div>
    </div>
  );
}

export function Stage({ studio, setStudio }: StudioProps) {
  const { art, past, future } = studio;
  const hasKept = isKept(studio);

  return (
    <section
      aria-label='Preview'
      className='flex min-h-0 flex-1 flex-col items-center justify-center gap-4 p-3 @3xl:gap-8 @3xl:p-6'
    >
      <div className='grid size-40 shrink-0 @sm:size-48 @3xl:size-72'>
        <AvatarArt
          options={art}
          label={`Avatar of ${art.seed}`}
          className={LAYER}
        />
      </div>
      <div
        role='toolbar'
        aria-label='Avatar'
        className='bg-card hairline-ring ring-border flex items-center gap-0.5 rounded-full p-1 shadow-[0_1px_2px_rgb(0_0_0/0.04)]'
      >
        <Button
          variant='ghost'
          size='icon-sm'
          disabled={past.length === 0}
          aria-label='Undo'
          onClick={() => setStudio(withUndo)}
        >
          <UndoIcon />
        </Button>
        <Button
          variant='ghost'
          size='icon-sm'
          disabled={future.length === 0}
          aria-label='Redo'
          onClick={() => setStudio(withRedo)}
        >
          <RedoIcon />
        </Button>
        <Button
          variant='ghost'
          size='sm'
          aria-keyshortcuts='R'
          onClick={() => setStudio(withRoll)}
        >
          <DiceIcon />
          Surprise me
        </Button>
        <Button
          variant='ghost'
          size='sm'
          disabled={hasKept}
          aria-keyshortcuts='S'
          onClick={() => setStudio(withKept)}
        >
          <BookmarkIcon
            className={cn('size-4', hasKept && 'text-primary-ink')}
          />
          {keepLabelOf(hasKept)}
        </Button>
      </div>
      <InUse art={art} />
    </section>
  );
}
