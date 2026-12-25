'use client';

import { useState } from 'react';

import { ArrowUpDownIcon, CheckIcon, XIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { Color, ColorPicker } from '@/registry/ndeko/ui/color-picker';
import { Input } from '@/registry/ndeko/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/registry/ndeko/ui/popover';

import {
  CARD,
  CHIP,
  ENTER,
  colorOf,
  fillStyleOf,
  ratioTextOf,
} from './_parts/surface';

const CHIP_BUTTON =
  'focus-visible:ring-ring/40 size-8 cursor-pointer outline-none focus-visible:ring-[3px]';

const PASS =
  'bg-success/10 text-success-foreground flex size-5 items-center justify-center rounded-full [&_svg]:size-3';

const FAIL =
  'bg-destructive/10 text-destructive-ink flex size-5 items-center justify-center rounded-full [&_svg]:size-3';

const RULES = [
  {
    label: 'Body text, AA',
    hint: '4.5 to 1',
    minimum: 4.5,
  },
  {
    label: 'Body text, AAA',
    hint: '7 to 1',
    minimum: 7.0,
  },
  {
    label: 'Large text, AA',
    hint: '3 to 1, from 24 px',
    minimum: 3.0,
  },
  {
    label: 'Icons and borders',
    hint: '3 to 1',
    minimum: 3.0,
  },
];

const ENOUGH_CONTRAST = 4.5;

const FIRST_INK = colorOf('#947120');

const FIRST_GROUND = colorOf('#FEF9E7');

function atLightness(ink: Color, lightness: number) {
  const [hue, saturation] = ink.hsl();
  return Color.fromHsl(hue, saturation, lightness);
}

function passes(ink: Color, ground: Color) {
  return ink.contrastWith(ground) >= ENOUGH_CONTRAST;
}

function suggestionFor(ink: Color, ground: Color) {
  if (passes(ink, ground)) {
    return null;
  }
  const [, , start] = ink.hsl();
  for (let distance = 1; distance <= 100; distance += 1) {
    const gap = distance / 100;
    const darker = atLightness(ink, Math.max(start - gap, 0));
    if (passes(darker, ground)) {
      return darker;
    }
    const lighter = atLightness(ink, Math.min(start + gap, 1));
    if (passes(lighter, ground)) {
      return lighter;
    }
  }
  return null;
}

type ColorInputProps = {
  label: string;
  value: Color;
  onValueChange: (color: Color) => void;
};

function ColorInput({ label, value, onValueChange }: ColorInputProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const shown = draft ?? value.hex();
  const isWrong = Color.parse(shown) === null;

  function type(text: string) {
    setDraft(text);
    const color = Color.parse(text);
    if (color) {
      onValueChange(color);
    }
  }

  return (
    <div className='flex flex-col gap-1.5'>
      <span className='text-[13px] font-medium'>{label}</span>
      <div className='flex gap-2'>
        <Popover>
          <PopoverTrigger
            className={cn(CHIP, CHIP_BUTTON)}
            style={fillStyleOf(value)}
            aria-label={`Choose the ${label}`}
          />
          <PopoverContent className='w-72 p-3'>
            <ColorPicker
              value={value}
              showAlpha={false}
              onValueChange={onValueChange}
            />
          </PopoverContent>
        </Popover>
        <Input
          className='min-w-0 flex-1 tabular-nums'
          aria-label={`${label} as a hex value`}
          aria-invalid={isWrong}
          spellCheck={false}
          value={shown}
          onValueChange={type}
          onBlur={() => setDraft(null)}
        />
      </div>
    </div>
  );
}

function Verdict({ isPassed }: { isPassed: boolean }) {
  if (isPassed) {
    return (
      <span className={PASS} role='img' aria-label='Passes'>
        <CheckIcon />
      </span>
    );
  }
  return (
    <span className={FAIL} role='img' aria-label='Fails'>
      <XIcon />
    </span>
  );
}

export default function ColorPicker08() {
  const [ink, setInk] = useState(FIRST_INK);
  const [ground, setGround] = useState(FIRST_GROUND);
  const ratio = ink.contrastWith(ground);
  const suggestion = suggestionFor(ink, ground);

  function swap() {
    setInk(ground);
    setGround(ink);
  }

  return (
    <section
      aria-label='Contrast checker'
      className={cn(CARD, 'flex w-full max-w-md flex-col gap-5 p-4')}
    >
      <div
        className='hairline-ring ring-foreground/10 flex flex-col gap-1 rounded-lg px-5 py-6 transition-colors duration-150'
        style={{ ...fillStyleOf(ground), color: ink.hex() }}
      >
        <p className='text-2xl font-semibold'>Opening hours</p>
        <p className='text-sm'>
          Monday to Friday from nine to seven, and on Saturday until noon.
        </p>
      </div>
      <div className='flex items-end gap-2 max-sm:flex-col max-sm:items-stretch'>
        <div className='min-w-0 flex-1'>
          <ColorInput label='Text' value={ink} onValueChange={setInk} />
        </div>
        <Button
          variant='ghost'
          size='icon'
          className='text-muted-foreground max-sm:self-center sm:[&_svg]:rotate-90'
          aria-label='Swap the two colors'
          onClick={swap}
        >
          <ArrowUpDownIcon />
        </Button>
        <div className='min-w-0 flex-1'>
          <ColorInput
            label='Background'
            value={ground}
            onValueChange={setGround}
          />
        </div>
      </div>
      <div className='flex items-baseline justify-between gap-3'>
        <span className='text-muted-foreground text-xs'>Contrast ratio</span>
        <span role='status' className='text-2xl font-semibold tabular-nums'>
          {ratioTextOf(ratio)}
        </span>
      </div>
      <ul className='flex flex-col gap-2.5'>
        {RULES.map(({ label, hint, minimum }) => (
          <li key={label} className='flex items-center gap-2.5 text-[13px]'>
            <Verdict isPassed={ratio >= minimum} />
            <span>{label}</span>
            <span className='text-muted-foreground ml-auto text-xs tabular-nums'>
              {hint}
            </span>
          </li>
        ))}
      </ul>
      {suggestion && (
        <div
          className={cn(
            ENTER,
            'bg-foreground/[0.03] flex items-center gap-3 rounded-lg p-2.5'
          )}
        >
          <span
            className={cn(CHIP, 'size-7')}
            style={fillStyleOf(suggestion)}
          />
          <span className='min-w-0 flex-1 text-xs text-pretty tabular-nums'>
            {`The nearest text color that passes AA is ${suggestion.hex()}`}
          </span>
          <Button
            variant='outline'
            size='sm'
            onClick={() => setInk(suggestion)}
          >
            Use it
          </Button>
        </div>
      )}
    </section>
  );
}
