'use client';

import {
  BookmarkIcon,
  CopyPlusIcon,
  PenIcon,
  Trash2Icon,
  XIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';

import { RATIO_CLASSES, RATIO_LABELS, altOf, type Shot } from './data';
import { ENTER } from './panel';
import { Picture } from './picture';

const PANEL =
  'bg-card hairline-ring ring-border flex min-w-0 flex-col gap-4 rounded-xl p-4';

function keepLabelOf(isKept: boolean) {
  if (isKept) {
    return 'Kept';
  }
  return 'Keep picture';
}

function keepVariantOf(isKept: boolean) {
  if (isKept) {
    return 'secondary';
  }
  return 'outline';
}

type DetailProps = {
  shot: Shot;
  isBusy: boolean;
  onKeep: () => void;
  onVary: () => void;
  onReuse: () => void;
  onRemove: () => void;
  onClose: () => void;
};

export function Detail({
  shot,
  isBusy,
  onKeep,
  onVary,
  onReuse,
  onRemove,
  onClose,
}: DetailProps) {
  return (
    <section aria-label='Picture' className={cn(PANEL, ENTER)}>
      <div className='flex items-center justify-between gap-2'>
        <h2 className='text-[13px] font-medium'>{`Picture ${shot.id + 1}`}</h2>
        <Button
          size='icon-sm'
          variant='ghost'
          aria-label='Close the picture'
          onClick={onClose}
        >
          <XIcon />
        </Button>
      </div>
      <Picture
        seed={shot.seed}
        label={altOf(shot)}
        className={cn('w-full rounded-lg', RATIO_CLASSES[shot.ratio])}
      />
      <p className='text-[13px] text-pretty'>{shot.prompt}</p>
      <dl className='grid grid-cols-[4rem_minmax(0,1fr)] gap-y-1 text-xs'>
        <dt className='text-muted-foreground'>Style</dt>
        <dd>{shot.style}</dd>
        <dt className='text-muted-foreground'>Shape</dt>
        <dd>{RATIO_LABELS[shot.ratio]}</dd>
        <dt className='text-muted-foreground'>Seed</dt>
        <dd className='tabular-nums'>{shot.seed}</dd>
      </dl>
      <div className='grid grid-cols-2 gap-1.5'>
        <Button
          variant={keepVariantOf(shot.isKept)}
          aria-pressed={shot.isKept}
          onClick={onKeep}
        >
          <BookmarkIcon />
          {keepLabelOf(shot.isKept)}
        </Button>
        <Button variant='outline' disabled={isBusy} onClick={onVary}>
          <CopyPlusIcon />
          Draw variations
        </Button>
        <Button variant='ghost' onClick={onReuse}>
          <PenIcon />
          Reuse the text
        </Button>
        <Button variant='ghost' onClick={onRemove}>
          <Trash2Icon />
          Remove
        </Button>
      </div>
    </section>
  );
}
