'use client';

import { useState } from 'react';

import { CheckIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  ART_STYLE_LABELS,
  AvatarArt,
  PALETTES,
  paletteIndexOf,
  type ArtShape,
  type ArtStyle,
} from '@/registry/ndeko/ui/avatar-art';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';

import { CARD } from './_parts/art-option';

const SEED = 'Tidal Paper Co';

const PALETTE_ROW =
  'focus-visible:ring-ring/30 flex w-full cursor-pointer items-center gap-3 rounded-md px-2.5 py-2 text-left text-[13px] outline-none transition-colors duration-150 hover:bg-foreground/[0.04] focus-visible:ring-[3px] aria-pressed:bg-foreground/[0.06]';

const STYLES: ArtStyle[] = ['tiles', 'rings', 'pixel', 'critter'];

const SHAPES: Segment<ArtShape>[] = [
  { value: 'circle', label: 'Circle' },
  { value: 'rounded', label: 'Rounded' },
  { value: 'square', label: 'Square' },
];

const DRAWN_PALETTE = PALETTES[paletteIndexOf({ seed: SEED })];

const NO_COLORS: string[] = [];

type PaletteRowProps = {
  name: string;
  hint?: string;
  colors: string[];
  isChosen: boolean;
  onPick: () => void;
};

function PaletteRow({ name, hint, colors, isChosen, onPick }: PaletteRowProps) {
  return (
    <button
      type='button'
      aria-pressed={isChosen}
      className={PALETTE_ROW}
      onClick={onPick}
    >
      <span className='min-w-0 flex-1 truncate'>{name}</span>
      {hint && <span className='text-muted-foreground text-xs'>{hint}</span>}
      <span className='flex -space-x-1'>
        {colors.map((color) => (
          <span
            key={color}
            className='ring-card size-4 rounded-full ring-2'
            style={{ background: color }}
          />
        ))}
      </span>
      <span className='text-primary-ink flex size-3.5 [&_svg]:size-3.5'>
        {isChosen && <CheckIcon />}
      </span>
    </button>
  );
}

export default function AvatarGenerator04() {
  const [palette, setPalette] = useState<number | undefined>(1);
  const [shape, setShape] = useState<ArtShape>('rounded');

  return (
    <section
      aria-label='Avatar palette'
      className={cn(CARD, 'grid w-full max-w-2xl gap-1.5 p-1.5 sm:grid-cols-2')}
    >
      <div className='bg-foreground/[0.03] flex flex-col justify-between gap-6 rounded-lg p-5'>
        <div className='grid grid-cols-2 justify-items-center gap-5'>
          {STYLES.map((style) => (
            <AvatarArt
              key={style}
              options={{ seed: SEED, style, palette, shape }}
              label={`${ART_STYLE_LABELS[style]} style`}
              className='size-20'
            />
          ))}
        </div>
        <div className='bg-card hairline-ring ring-border flex items-center gap-2.5 rounded-lg p-2.5'>
          <AvatarArt
            options={{ seed: SEED, style: 'tiles', palette, shape }}
            className='size-8'
          />
          <div className='flex min-w-0 flex-col'>
            <span className='truncate text-[13px] font-medium'>{SEED}</span>
            <span className='text-muted-foreground truncate text-xs'>
              Fictional workspace, 12 members
            </span>
          </div>
        </div>
      </div>
      <div className='flex flex-col gap-3 p-2'>
        <Segments
          label='Shape'
          value={shape}
          segments={SHAPES}
          onValueChange={setShape}
        />
        <div
          role='group'
          aria-label='Palette'
          className='flex flex-col gap-0.5'
        >
          <PaletteRow
            name='From the name'
            hint={DRAWN_PALETTE.name}
            colors={NO_COLORS}
            isChosen={palette === undefined}
            onPick={() => setPalette(undefined)}
          />
          {PALETTES.map((choice, index) => (
            <PaletteRow
              key={choice.name}
              name={choice.name}
              colors={[choice.ground, ...choice.colors]}
              isChosen={palette === index}
              onPick={() => setPalette(index)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
