'use client';

import { HeartIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';

import type { Track } from './data';
import { isLiked, toggleLike } from './model';
import type { Store } from './store';

const SWAP =
  'grid size-4 place-items-center [&>span]:col-start-1 [&>span]:row-start-1 [&_svg]:size-full';

const GLYPH =
  'flex size-full transition-[opacity,scale,filter] duration-150 ease-(--ease-out-strong) motion-reduce:transition-opacity';

function glyphLookOf(isShown: boolean) {
  if (isShown) {
    return 'opacity-100';
  }
  return 'scale-[0.6] opacity-0 blur-[2px]';
}

type GlyphSwapProps = {
  isOn: boolean;
  on: React.ReactNode;
  off: React.ReactNode;
};

export function GlyphSwap({ isOn, on, off }: GlyphSwapProps) {
  return (
    <span aria-hidden='true' className={SWAP}>
      <span className={cn(GLYPH, glyphLookOf(isOn))}>{on}</span>
      <span className={cn(GLYPH, glyphLookOf(!isOn))}>{off}</span>
    </span>
  );
}

function likeLabelOf(isTrackLiked: boolean, title: string) {
  if (isTrackLiked) {
    return `Remove ${title} from liked songs`;
  }
  return `Add ${title} to liked songs`;
}

type LikeButtonProps = {
  store: Store;
  track: Track;
  className?: string;
};

export function LikeButton({ store, track, className }: LikeButtonProps) {
  const { player, act } = store;
  const isTrackLiked = isLiked(player, track.id);

  return (
    <Button
      variant='ghost'
      size='icon-sm'
      className={cn(
        'text-muted-foreground aria-pressed:text-primary-ink rounded-full',
        className
      )}
      aria-label={likeLabelOf(isTrackLiked, track.title)}
      aria-pressed={isTrackLiked}
      onClick={() => act((current) => toggleLike(current, track.id))}
    >
      <GlyphSwap
        isOn={isTrackLiked}
        on={<HeartIcon fill='currentColor' />}
        off={<HeartIcon />}
      />
    </Button>
  );
}

type EmptyNoteProps = {
  title: string;
  line: string;
  icon: React.ReactNode;
};

export function EmptyNote({ title, line, icon }: EmptyNoteProps) {
  return (
    <div className='flex flex-col items-center justify-center gap-1 px-6 py-14 text-center'>
      <span className='keycap-3d text-muted-foreground mb-2 grid size-9 place-items-center rounded-lg'>
        {icon}
      </span>
      <p className='text-sm font-medium'>{title}</p>
      <p className='text-muted-foreground max-w-xs text-[13px]'>{line}</p>
    </div>
  );
}
