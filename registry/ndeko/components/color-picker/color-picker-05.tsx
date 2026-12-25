'use client';

import { useState } from 'react';

import { ChevronDownIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Color, ColorPicker } from '@/registry/ndeko/ui/color-picker';
import { CopyButton } from '@/registry/ndeko/ui/copy-button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/registry/ndeko/ui/popover';

import {
  CARD,
  CHIP,
  colorOf,
  fillStyleOf,
  gradeOf,
  ratioTextOf,
} from './_parts/surface';

const STEPS = [
  { step: 50, lightness: 0.97 },
  { step: 100, lightness: 0.93 },
  { step: 200, lightness: 0.86 },
  { step: 300, lightness: 0.76 },
  { step: 400, lightness: 0.65 },
  { step: 500, lightness: 0.55 },
  { step: 600, lightness: 0.46 },
  { step: 700, lightness: 0.38 },
  { step: 800, lightness: 0.3 },
  { step: 900, lightness: 0.22 },
  { step: 950, lightness: 0.14 },
];

const BASE =
  'bg-card hairline-ring ring-foreground/12 hover:bg-foreground/[0.02] focus-visible:ring-ring/30 flex h-8 cursor-pointer items-center gap-2 rounded-md px-2.5 text-[13px] tabular-nums outline-none transition-colors duration-150 focus-visible:ring-[3px]';

const STEP =
  'focus-visible:ring-ring/60 flex h-20 min-w-0 flex-1 cursor-pointer flex-col justify-between p-1.5 text-left text-[11px] tabular-nums outline-none focus-visible:z-10 focus-visible:ring-[3px] aria-pressed:grow-[2] max-sm:h-10 max-sm:flex-none max-sm:flex-row max-sm:items-center max-sm:px-3';

const GROUNDS = [
  { label: 'On white', ground: colorOf('#FFFFFF') },
  { label: 'On black', ground: colorOf('#000000') },
];

const FIRST_BASE = colorOf('#0F766E');

type Shade = { step: number; color: Color };

function softened(saturation: number, lightness: number) {
  const distance = Math.abs(lightness - 0.5) / 0.5;
  return saturation * (1 - distance * 0.25);
}

function paletteOf(base: Color): Shade[] {
  const [hue, saturation] = base.hsl();
  return STEPS.map(({ step, lightness }) => {
    const soft = softened(saturation, lightness);
    return { step, color: Color.fromHsl(hue, soft, lightness) };
  });
}

function inkedStyleOf(ground: Color, ink: string) {
  return { ...fillStyleOf(ground), color: ink };
}

function variablesOf(palette: readonly Shade[]) {
  const lines = palette.map(
    ({ step, color }) => `--brand-${step}: ${color.hex()};`
  );
  return lines.join('\n');
}

export default function ColorPicker05() {
  const [base, setBase] = useState(FIRST_BASE);
  const [step, setStep] = useState(600);
  const palette = paletteOf(base);
  const current = palette.find((shade) => shade.step === step);
  const color = current?.color ?? base;

  return (
    <section
      aria-label='Palette from one color'
      className={cn(CARD, 'flex w-full max-w-3xl flex-col gap-4 p-4')}
    >
      <div className='flex items-center gap-2'>
        <Popover>
          <PopoverTrigger
            className={BASE}
            aria-label={`Base color ${base.hex()}`}
          >
            <span
              className={cn(CHIP, 'size-4 rounded-[4px]')}
              style={fillStyleOf(base)}
            />
            {base.hex()}
            <ChevronDownIcon className='text-muted-foreground size-3.5' />
          </PopoverTrigger>
          <PopoverContent className='w-72 p-3'>
            <ColorPicker
              value={base}
              onValueChange={setBase}
              showAlpha={false}
            />
          </PopoverContent>
        </Popover>
        <span className='text-muted-foreground text-xs'>Base color</span>
        <CopyButton
          className='ml-auto'
          text={variablesOf(palette)}
          label='Copy the palette as CSS variables'
        />
      </div>
      <div className='hairline-ring ring-foreground/10 flex overflow-hidden rounded-lg max-sm:flex-col'>
        {palette.map((shade) => (
          <button
            key={shade.step}
            type='button'
            className={STEP}
            style={inkedStyleOf(shade.color, shade.color.ink())}
            aria-pressed={shade.step === step}
            aria-label={`Step ${shade.step}, ${shade.color.hex()}`}
            onClick={() => setStep(shade.step)}
          >
            <span>{shade.step}</span>
            <span className='sm:sr-only'>{shade.color.hex()}</span>
          </button>
        ))}
      </div>
      <div
        className='grid gap-2 sm:grid-cols-[auto_1fr_1fr]'
        aria-live='polite'
      >
        <div className='flex min-w-36 items-center gap-2.5 p-2'>
          <span className={cn(CHIP, 'size-9')} style={fillStyleOf(color)} />
          <div className='flex flex-col text-xs tabular-nums'>
            <span className='text-[13px] font-medium'>{`Step ${step}`}</span>
            <span className='text-muted-foreground'>{color.hex()}</span>
          </div>
        </div>
        {GROUNDS.map(({ label, ground }) => {
          const ratio = color.contrastWith(ground);
          return (
            <div
              key={label}
              className='hairline-ring ring-foreground/10 flex items-center justify-between gap-2 rounded-lg px-3 py-2'
              style={inkedStyleOf(ground, color.hex())}
            >
              <span className='text-sm font-medium'>{label}</span>
              <span className='flex flex-col text-right text-xs tabular-nums'>
                <span>{ratioTextOf(ratio)}</span>
                <span>{gradeOf(ratio)}</span>
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
