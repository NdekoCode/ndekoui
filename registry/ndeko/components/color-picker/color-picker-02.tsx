'use client';

import { useState, type KeyboardEvent } from 'react';

import { FolderIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { ColorSwatches, type Color } from '@/registry/ndeko/ui/color-picker';

import { CARD, colorOf } from './_parts/surface';

const FAMILIES = [
  {
    name: 'Calm',
    colors: ['#0F766E', '#0E7490', '#0369A1', '#4338CA', '#64748B', '#57534E'],
  },
  {
    name: 'Warm',
    colors: ['#B91C1C', '#C2410C', '#B45309', '#A16207', '#9F1239', '#7C2D12'],
  },
  {
    name: 'Bright',
    colors: ['#EF4444', '#F59E0B', '#22C55E', '#06B6D4', '#6366F1', '#EC4899'],
  },
  {
    name: 'Soft',
    colors: ['#FCA5A5', '#FCD34D', '#86EFAC', '#67E8F9', '#A5B4FC', '#F9A8D4'],
  },
];

const EVERY_COLOR = FAMILIES.flatMap((family) => family.colors);

const FIRST_COLOR = colorOf('#0E7490');

const STEPS: Record<string, number> = {
  ArrowRight: 1,
  ArrowLeft: -1,
  ArrowDown: 6,
  ArrowUp: -6,
};

function familyOf(color: Color) {
  const hex = color.hex();
  const found = FAMILIES.find((family) => family.colors.includes(hex));
  return found?.name ?? 'Custom';
}

function folderStyleOf(color: Color) {
  const hex = color.hex();
  return {
    color: hex,
    background: `color-mix(in oklab,${hex} 14%,transparent)`,
  };
}

function movedOf(color: Color, step: number) {
  const index = EVERY_COLOR.indexOf(color.hex());
  const start = Math.max(index, 0);
  const count = EVERY_COLOR.length;
  const next = (start + step + count) % count;
  return colorOf(EVERY_COLOR[next]);
}

export default function ColorPicker02() {
  const [color, setColor] = useState(FIRST_COLOR);

  function pressKey(event: KeyboardEvent) {
    const step = STEPS[event.key];
    if (step === undefined) {
      return;
    }
    event.preventDefault();
    setColor(movedOf(color, step));
  }

  return (
    <section
      aria-label='Folder color'
      className={cn(CARD, 'flex w-full max-w-xs flex-col gap-4 p-4')}
    >
      <div className='flex items-center gap-3'>
        <span
          className='flex size-10 items-center justify-center rounded-lg transition-colors duration-150'
          style={folderStyleOf(color)}
        >
          <FolderIcon className='size-5' />
        </span>
        <div className='flex min-w-0 flex-col'>
          <span className='truncate text-sm font-medium'>Invoices 2026</span>
          <span
            role='status'
            className='text-muted-foreground text-xs tabular-nums'
          >
            {`${familyOf(color)}, ${color.hex()}`}
          </span>
        </div>
      </div>
      <div className='flex flex-col gap-3' onKeyDown={pressKey}>
        {FAMILIES.map((family) => (
          <div key={family.name} className='flex items-center gap-3'>
            <span className='text-muted-foreground w-12 text-xs'>
              {family.name}
            </span>
            <ColorSwatches
              label={family.name}
              colors={family.colors}
              value={color}
              onPick={setColor}
            />
          </div>
        ))}
      </div>
      <p className='text-muted-foreground text-xs'>
        Arrow keys move through the colors.
      </p>
    </section>
  );
}
