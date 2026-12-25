'use client';

import { useState } from 'react';

import { RotateCcwIcon, TriangleAlertIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { ColorPicker, type Color } from '@/registry/ndeko/ui/color-picker';
import { CopyButton } from '@/registry/ndeko/ui/copy-button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/registry/ndeko/ui/popover';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';

import { CARD, CHIP, colorOf, fillStyleOf } from './_parts/surface';

const TOKEN_ROW =
  'hover:bg-foreground/[0.04] focus-visible:ring-ring/30 flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-[13px] outline-none transition-colors duration-150 focus-visible:ring-[3px]';

const PREVIEW =
  'flex flex-col gap-4 rounded-lg bg-(--t-background) p-5 text-(--t-foreground) transition-colors duration-150';

const TOKENS = [
  {
    name: 'background',
    label: 'Page',
    light: '#FAFAF9',
    dark: '#171717',
  },
  {
    name: 'card',
    label: 'Card',
    light: '#FFFFFF',
    dark: '#232323',
  },
  {
    name: 'foreground',
    label: 'Text',
    light: '#1C1917',
    dark: '#F5F5F4',
  },
  {
    name: 'muted',
    label: 'Quiet text',
    light: '#6B6560',
    dark: '#A8A29E',
  },
  {
    name: 'primary',
    label: 'Accent',
    light: '#4338CA',
    dark: '#A5B4FC',
  },
  {
    name: 'on-primary',
    label: 'Text on accent',
    light: '#FFFFFF',
    dark: '#1E1B4B',
  },
];

/** Tokens drawn on each other, by their place in the list. */
const PAIRS = [
  { ink: 2, ground: 0 },
  { ink: 3, ground: 1 },
  { ink: 2, ground: 1 },
  { ink: 5, ground: 4 },
];

const ENOUGH_CONTRAST = 4.5;

type Mode = 'light' | 'dark';

/** One color for each token, in the order of the list. */
type Theme = readonly Color[];

const MODES: Segment<Mode>[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

const FIRST_THEMES: Record<Mode, Theme> = {
  light: TOKENS.map((token) => colorOf(token.light)),
  dark: TOKENS.map((token) => colorOf(token.dark)),
};

function hexesOf(theme: Theme) {
  return theme.map((color) => color.hex()).join(' ');
}

function previewStyleOf(theme: Theme) {
  const entries = TOKENS.map((token, index) => [
    `--t-${token.name}`,
    theme[index].css(),
  ]);
  return Object.fromEntries(entries) as React.CSSProperties;
}

function blockOf(selector: string, theme: Theme) {
  const lines = TOKENS.map(
    (token, index) => `  --${token.name}: ${theme[index].css()};`
  );
  return [`${selector} {`, ...lines, '}'].join('\n');
}

function cssOf(themes: Record<Mode, Theme>) {
  const light = blockOf(':root', themes.light);
  const dark = blockOf('.dark', themes.dark);
  return `${light}\n\n${dark}`;
}

function weakPairsOf(theme: Theme) {
  const rated = PAIRS.map(({ ink, ground }) => ({
    ink: TOKENS[ink].label,
    ground: TOKENS[ground].label.toLowerCase(),
    ratio: theme[ink].contrastWith(theme[ground]),
  }));
  const weak = rated.filter((pair) => pair.ratio < ENOUGH_CONTRAST);
  return weak.map(
    ({ ink, ground, ratio }) => `${ink} on ${ground}: ${ratio.toFixed(1)} to 1`
  );
}

function verdictOf(count: number) {
  if (count === 0) {
    return 'Every text pair reaches 4.5 to 1';
  }
  return `${countOf(count, 'pair')} under 4.5 to 1`;
}

function ThemePreview({ theme }: { theme: Theme }) {
  return (
    <div className={PREVIEW} style={previewStyleOf(theme)}>
      <div className='flex flex-col gap-3 rounded-lg bg-(--t-card) p-4 shadow-sm'>
        <p className='text-sm font-medium'>Saturday workshop</p>
        <p className='text-[13px] text-(--t-muted)'>
          Twelve places, eight taken. Bring gloves.
        </p>
        <span className='flex h-8 w-fit items-center rounded-md bg-(--t-primary) px-3 text-[13px] font-medium text-(--t-on-primary)'>
          Book a place
        </span>
      </div>
      <p className='text-[13px]'>
        Doors open at nine.{' '}
        <span className='text-(--t-primary) underline underline-offset-4'>
          See the map
        </span>
      </p>
    </div>
  );
}

export default function ColorPicker06() {
  const [mode, setMode] = useState<Mode>('light');
  const [themes, setThemes] = useState(FIRST_THEMES);
  const theme = themes[mode];
  const isUntouched = hexesOf(theme) === hexesOf(FIRST_THEMES[mode]);
  const weak = weakPairsOf(theme);

  function change(next: Theme) {
    setThemes({ ...themes, [mode]: next });
  }

  return (
    <section
      aria-label='Theme tokens'
      className={cn(
        CARD,
        'grid w-full max-w-2xl gap-1.5 p-1.5 sm:grid-cols-[16rem_1fr]'
      )}
    >
      <div className='flex flex-col gap-3 p-2.5'>
        <Segments
          label='Mode'
          value={mode}
          segments={MODES}
          onValueChange={setMode}
        />
        <div className='flex flex-col'>
          {TOKENS.map((token, index) => (
            <Popover key={token.name}>
              <PopoverTrigger className={TOKEN_ROW}>
                <span
                  className={cn(CHIP, 'size-5')}
                  style={fillStyleOf(theme[index])}
                />
                <span className='min-w-0 flex-1 truncate'>{token.label}</span>
                <span className='text-muted-foreground text-xs tabular-nums'>
                  {theme[index].hex()}
                </span>
              </PopoverTrigger>
              <PopoverContent className='w-72 p-3'>
                <ColorPicker
                  value={theme[index]}
                  showAlpha={false}
                  onValueChange={(color) => change(theme.with(index, color))}
                />
              </PopoverContent>
            </Popover>
          ))}
        </div>
        <div className='mt-auto flex items-center justify-between'>
          <Button
            variant='ghost'
            size='sm'
            disabled={isUntouched}
            onClick={() => change(FIRST_THEMES[mode])}
          >
            <RotateCcwIcon />
            Reset
          </Button>
          <CopyButton text={cssOf(themes)} label='Copy both modes as CSS' />
        </div>
      </div>
      <div className='bg-foreground/[0.03] flex min-w-0 flex-col gap-3 rounded-lg p-3'>
        <ThemePreview theme={theme} />
        <div
          role='status'
          className='flex flex-col gap-1 px-1 text-xs tabular-nums'
        >
          <p className='flex items-center gap-1.5'>
            {weak.length > 0 && (
              <TriangleAlertIcon className='text-warning-foreground size-3.5' />
            )}
            {verdictOf(weak.length)}
          </p>
          {weak.map((line) => (
            <p key={line} className='text-muted-foreground'>
              {line}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
