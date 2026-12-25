'use client';

import { XIcon } from '@/registry/ndeko/lib/icons';
import { AvatarArt } from '@/registry/ndeko/ui/avatar-art';

import {
  withoutKept,
  withTaken,
  type Keepsake,
  type StudioProps,
} from './model';

const PICTURE =
  'focus-visible:ring-ring/25 block cursor-pointer rounded-full outline-none transition-[scale] duration-150 focus-visible:ring-[3px] active:scale-[0.97] motion-reduce:transition-none';

const REMOVE =
  'bg-card hairline-ring ring-border text-muted-foreground hover:text-foreground focus-visible:ring-ring/25 absolute -top-1 -right-1 inline-flex size-5 cursor-pointer items-center justify-center rounded-full outline-none transition-[opacity,color] duration-150 group-focus-within:opacity-100 group-hover:opacity-100 focus-visible:ring-[3px] pointer-fine:opacity-0 [&_svg]:size-3';

type KeptProps = {
  kept: Keepsake;
  onTake: () => void;
  onRemove: () => void;
};

function Kept({ kept, onTake, onRemove }: KeptProps) {
  const { art } = kept;

  return (
    <li className='group relative shrink-0 transition-[opacity,scale] duration-200 ease-(--ease-out-strong) motion-reduce:transition-none starting:scale-90 starting:opacity-0'>
      <button
        type='button'
        aria-label={`Go back to ${art.seed}`}
        onClick={onTake}
        className={PICTURE}
      >
        <AvatarArt options={art} className='size-12' />
      </button>
      <button
        type='button'
        aria-label={`Remove ${art.seed} from the shelf`}
        onClick={onRemove}
        className={REMOVE}
      >
        <XIcon />
      </button>
    </li>
  );
}

export function Shelf({ studio, setStudio }: StudioProps) {
  const { shelf } = studio;
  const isEmpty = shelf.length === 0;

  function take(kept: Keepsake) {
    setStudio((current) => withTaken(current, kept));
  }

  function remove(id: number) {
    setStudio((current) => withoutKept(current, id));
  }

  return (
    <section
      aria-label='Shelf'
      className='flex shrink-0 items-center gap-4 px-4 py-3'
    >
      <h2 className='text-muted-foreground shrink-0 text-xs font-medium'>
        Shelf
      </h2>
      {isEmpty && (
        <p className='text-muted-foreground flex h-14 items-center text-[13px]'>
          Keep a drawing to find it here.
        </p>
      )}
      {!isEmpty && (
        <ul className='flex min-w-0 flex-1 gap-3 overflow-x-auto p-1.5'>
          {shelf.map((kept) => (
            <Kept
              key={kept.id}
              kept={kept}
              onTake={() => take(kept)}
              onRemove={() => remove(kept.id)}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
