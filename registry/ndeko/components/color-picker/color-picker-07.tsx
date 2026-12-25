'use client';

import { useState, type KeyboardEvent } from 'react';

import { ClockIcon, PinIcon, PinOffIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import {
  ColorPicker,
  ColorSwatch,
  type Color,
} from '@/registry/ndeko/ui/color-picker';

import { CARD, ENTER, colorOf } from './_parts/surface';

const MOST_RECENT = 7;

const MOST_SAVED = 7;

const EMPTY_SLOT =
  'size-6 rounded-md border border-dashed border-foreground/15';

const PARTS = [
  { label: 'Sky', path: 'M0 0H200V110H0Z', fill: '#BAE6FD' },
  {
    label: 'Hill',
    path: 'M0 84C40 62 70 64 104 78S170 88 200 70V110H0Z',
    fill: '#4D7C0F',
  },
  { label: 'House', path: 'M84 50H128V88H84Z', fill: '#FEF3C7' },
  { label: 'Roof', path: 'M78 52L106 28L134 52Z', fill: '#B45309' },
];

const FIRST_PICTURE = PARTS.map((part) => part.fill);

const FIRST_RECENT = FIRST_PICTURE.toReversed();

const FIRST_SAVED = ['#0369A1'];

const FIRST_COLOR = colorOf('#B45309');

function usedOf(recent: readonly string[], hex: string) {
  const older = recent.filter((kept) => kept !== hex);
  return [hex, ...older].slice(0, MOST_RECENT);
}

function toggledOf(colors: readonly string[], hex: string) {
  if (colors.includes(hex)) {
    return colors.filter((kept) => kept !== hex);
  }
  return [...colors, hex];
}

type SwatchRowProps = {
  label: string;
  colors: readonly string[];
  selected: string;
  onPick: (color: Color) => void;
};

function SwatchRow({ label, colors, selected, onPick }: SwatchRowProps) {
  const slots = Math.max(MOST_RECENT - colors.length, 0);

  return (
    <div role='group' aria-label={label} className='flex flex-wrap gap-1.5'>
      {colors.map((color) => (
        <span key={color} className={cn('flex', ENTER)}>
          <ColorSwatch
            color={color}
            isSelected={color === selected}
            onPick={onPick}
          />
        </span>
      ))}
      {Array.from({ length: slots }, (_, slot) => (
        <span key={slot} aria-hidden='true' className={EMPTY_SLOT} />
      ))}
    </div>
  );
}

export default function ColorPicker07() {
  const [picture, setPicture] = useState(FIRST_PICTURE);
  const [color, setColor] = useState(FIRST_COLOR);
  const [recent, setRecent] = useState(FIRST_RECENT);
  const [saved, setSaved] = useState(FIRST_SAVED);
  const hex = color.hex();
  const isSaved = saved.includes(hex);
  const isFull = saved.length >= MOST_SAVED;

  function paint(index: number) {
    setPicture(picture.with(index, hex));
    setRecent(usedOf(recent, hex));
  }

  function pressKey(event: KeyboardEvent, index: number) {
    if (event.key === 'Enter') {
      paint(index);
    }
  }

  return (
    <section
      aria-label='Recent colors'
      className={cn(
        CARD,
        'grid w-full max-w-2xl gap-5 p-4 sm:grid-cols-[1fr_15rem]'
      )}
    >
      <div className='flex min-w-0 flex-col gap-4'>
        <svg
          viewBox='0 0 200 110'
          role='group'
          aria-label='Picture to color'
          className='hairline-ring ring-foreground/10 w-full rounded-lg'
        >
          {PARTS.map((part, index) => (
            <path
              key={part.label}
              d={part.path}
              fill={picture[index]}
              role='button'
              tabIndex={0}
              aria-label={`Paint the ${part.label}`}
              className='focus-visible:stroke-ring cursor-pointer transition-[fill,opacity] duration-150 outline-none hover:opacity-85 focus-visible:stroke-2'
              onClick={() => paint(index)}
              onKeyDown={(event) => pressKey(event, index)}
            />
          ))}
        </svg>
        <p className='text-muted-foreground text-xs'>
          Choose a color, then press a shape. A color becomes recent once it is
          used.
        </p>
        <div className='flex flex-col gap-1.5'>
          <h4 className='text-muted-foreground flex items-center gap-1.5 text-xs'>
            <ClockIcon className='size-3.5' />
            Recent
          </h4>
          <SwatchRow
            label='Recent colors'
            colors={recent}
            selected={hex}
            onPick={setColor}
          />
        </div>
        <div className='flex flex-col gap-1.5'>
          <h4 className='text-muted-foreground flex items-center gap-1.5 text-xs'>
            <PinIcon className='size-3.5' />
            Kept
          </h4>
          <SwatchRow
            label='Kept colors'
            colors={saved}
            selected={hex}
            onPick={setColor}
          />
        </div>
      </div>
      <div className='flex flex-col gap-3'>
        <ColorPicker value={color} showAlpha={false} onValueChange={setColor} />
        <Button
          variant='outline'
          size='sm'
          disabled={isFull && !isSaved}
          onClick={() => setSaved(toggledOf(saved, hex))}
        >
          {isSaved ? (
            <>
              <PinOffIcon />
              {`Stop keeping ${hex}`}
            </>
          ) : (
            <>
              <PinIcon />
              {`Keep ${hex}`}
            </>
          )}
        </Button>
      </div>
    </section>
  );
}
