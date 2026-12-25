'use client';

import { useState, type KeyboardEvent, type PointerEvent } from 'react';

import { CheckIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';
import { Slider } from '@/registry/ndeko/ui/slider';

type Channels = [number, number, number];

const PICKER = 'flex w-full flex-col gap-3';

const AREA =
  'relative h-36 w-full cursor-crosshair touch-none rounded-lg outline-none select-none focus-visible:ring-[3px] focus-visible:ring-ring/30';

const AREA_THUMB =
  'pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgb(0_0_0/0.25),0_1px_3px_rgb(0_0_0/0.3)]';

const TRACK =
  '[&>*>*]:h-3! [&>*>*]:[background:var(--track)]! [&>*>*>:first-child]:opacity-0';

const HUE_TRACK =
  'linear-gradient(to right,hsl(0 100% 50%),hsl(60 100% 50%),hsl(120 100% 50%),hsl(180 100% 50%),hsl(240 100% 50%),hsl(300 100% 50%),hsl(360 100% 50%))';

const CHECKER =
  'repeating-conic-gradient(color-mix(in oklab,var(--foreground) 18%,transparent) 0% 25%,transparent 0% 50%) 0 0/8px 8px';

const SWATCH =
  'relative flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md hairline-ring ring-foreground/15 outline-none transition-[scale,box-shadow] duration-150 ease-(--ease-out-strong) active:scale-[0.94] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-reduce:transition-none [&_svg]:size-3.5';

const FINE_STEP = 0.01;

const LARGE_STEP = 0.1;

const HEX = /^#?([0-9a-f]+)$/i;

const NUMBER = /^\d+\.?\d*$/;

function shareOf(part: number, whole: number) {
  if (whole <= 0) {
    return 0;
  }
  return part / whole;
}

function clampedShareOf(share: number) {
  const atLeastZero = Math.max(share, 0);
  return Math.min(atLeastZero, 1);
}

function byteOf(share: number) {
  return Math.round(clampedShareOf(share) * 255);
}

function percentOf(share: number) {
  return Math.round(share * 100);
}

function turnOf(hue: number) {
  const rest = hue % 360;
  return (rest + 360) % 360;
}

function hueOf([red, green, blue]: Channels, highest: number, spread: number) {
  if (spread === 0) {
    return 0;
  }
  if (highest === red) {
    const turn = (green - blue) / spread;
    return turnOf(60 * turn);
  }
  if (highest === green) {
    const turn = (blue - red) / spread;
    return 60 * (turn + 2);
  }
  const turn = (red - green) / spread;
  return 60 * (turn + 4);
}

function linearOf(channel: number) {
  const part = channel / 255;
  if (part <= 0.04045) {
    return part / 12.92;
  }
  const lifted = (part + 0.055) / 1.055;
  return lifted ** 2.4;
}

function fullDigitsOf(digits: string) {
  const doubled = digits.replace(/./g, '$&$&');
  switch (digits.length) {
    case 3:
      return `${doubled}FF`;
    case 4:
      return doubled;
    case 6:
      return `${digits}FF`;
    case 8:
      return digits;
    default:
      return null;
  }
}

function channelAt(digits: string, start: number) {
  const pair = digits.slice(start, start + 2);
  return parseInt(pair, 16);
}

function pairOf(channel: number) {
  const digits = channel.toString(16);
  return digits.padStart(2, '0').toUpperCase();
}

/** A color as hue (0 to 360), saturation, value and alpha (0 to 1). It never changes: each method returns a new one. */
class Color {
  constructor(
    readonly hue: number,
    readonly saturation: number,
    readonly value: number,
    readonly alpha = 1
  ) {}

  /** Channels from 0 to 255. */
  static fromRgb(red: number, green: number, blue: number) {
    const channels: Channels = [red / 255, green / 255, blue / 255];
    const highest = Math.max(...channels);
    const lowest = Math.min(...channels);
    const spread = highest - lowest;
    const hue = hueOf(channels, highest, spread);
    return new Color(hue, shareOf(spread, highest), highest);
  }

  /** Saturation and lightness from 0 to 1. */
  static fromHsl(hue: number, saturation: number, lightness: number) {
    const room = Math.min(lightness, 1 - lightness);
    const value = lightness + saturation * room;
    const share = shareOf(value - lightness, value);
    return new Color(turnOf(hue), 2 * share, value);
  }

  /** Reads 3, 4, 6 or 8 hexadecimal digits, with or without the number sign. */
  static parse(text: string) {
    const digits = HEX.exec(text.trim())?.[1] ?? '';
    const full = fullDigitsOf(digits);
    if (full === null) {
      return null;
    }
    const color = Color.fromRgb(
      channelAt(full, 0),
      channelAt(full, 2),
      channelAt(full, 4)
    );
    return color.withAlpha(channelAt(full, 6) / 255);
  }

  withAlpha(alpha: number) {
    return new Color(this.hue, this.saturation, this.value, alpha);
  }

  withHue(hue: number) {
    return new Color(hue, this.saturation, this.value, this.alpha);
  }

  rgb(): Channels {
    const chroma = this.value * this.saturation;
    const sector = turnOf(this.hue) / 60;
    const slope = Math.abs((sector % 2) - 1);
    const middle = chroma * (1 - slope);
    const base = this.value - chroma;
    const sectors: Channels[] = [
      [chroma, middle, 0],
      [middle, chroma, 0],
      [0, chroma, middle],
      [0, middle, chroma],
      [middle, 0, chroma],
      [chroma, 0, middle],
    ];
    const [red, green, blue] = sectors[Math.floor(sector)];
    return [byteOf(red + base), byteOf(green + base), byteOf(blue + base)];
  }

  hsl(): Channels {
    const lightness = this.value * (1 - this.saturation / 2);
    const room = Math.min(lightness, 1 - lightness);
    const saturation = shareOf(this.value - lightness, room);
    return [this.hue, saturation, lightness];
  }

  hex() {
    const pairs = this.rgb().map(pairOf);
    const solid = `#${pairs.join('')}`;
    if (this.alpha >= 1) {
      return solid;
    }
    return `${solid}${pairOf(byteOf(this.alpha))}`;
  }

  css() {
    const channels = this.rgb().join(' ');
    return `rgb(${channels} / ${this.alpha.toFixed(3)})`;
  }

  luminance() {
    const [red, green, blue] = this.rgb().map(linearOf);
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  }

  contrastWith(other: Color) {
    const own = this.luminance();
    const theirs = other.luminance();
    const lighter = Math.max(own, theirs) + 0.05;
    const darker = Math.min(own, theirs) + 0.05;
    return lighter / darker;
  }

  /** The text color that reads best on this one. */
  ink() {
    if (this.luminance() > 0.179) {
      return '#000000';
    }
    return '#FFFFFF';
  }
}

type ColorFormat = 'hex' | 'rgb' | 'hsl';

const FORMATS: readonly Segment<ColorFormat>[] = [
  { value: 'hex', label: 'Hex' },
  { value: 'rgb', label: 'RGB' },
  { value: 'hsl', label: 'HSL' },
];

const FORMAT_LABELS: Record<ColorFormat, readonly string[]> = {
  hex: ['Hex'],
  rgb: ['Red', 'Green', 'Blue'],
  hsl: ['Hue', 'Saturation', 'Lightness'],
};

/** The text of each field a format has: one for hex, three for the others. */
function colorTextsOf(format: ColorFormat, color: Color) {
  if (format === 'hex') {
    return [color.hex()];
  }
  if (format === 'rgb') {
    return color.rgb().map(String);
  }
  const [hue, saturation, lightness] = color.hsl();
  const parts = [Math.round(hue), percentOf(saturation), percentOf(lightness)];
  return parts.map(String);
}

function numberUpTo(highest: number, text: string) {
  const trimmed = text.trim();
  if (!NUMBER.test(trimmed)) {
    return null;
  }
  const number = Number(trimmed);
  if (number > highest) {
    return null;
  }
  return number;
}

function rgbChangedOf(color: Color, index: number, text: string) {
  const channel = numberUpTo(255, text);
  if (channel === null || !Number.isInteger(channel)) {
    return null;
  }
  const channels = color.rgb();
  channels[index] = channel;
  return Color.fromRgb(...channels).withAlpha(color.alpha);
}

function hslPartOf(index: number, text: string) {
  const isHue = index === 0;
  if (isHue) {
    return numberUpTo(360, text);
  }
  const percent = numberUpTo(100, text);
  if (percent === null) {
    return null;
  }
  return percent / 100;
}

function hslChangedOf(color: Color, index: number, text: string) {
  const part = hslPartOf(index, text);
  if (part === null) {
    return null;
  }
  const parts = color.hsl();
  parts[index] = part;
  return Color.fromHsl(...parts).withAlpha(color.alpha);
}

function changedOf(
  format: ColorFormat,
  color: Color,
  index: number,
  text: string
) {
  if (format === 'hex') {
    return Color.parse(text);
  }
  if (format === 'rgb') {
    return rgbChangedOf(color, index, text);
  }
  return hslChangedOf(color, index, text);
}

function isSamePaint(color: Color, text: string) {
  return Color.parse(text)?.hex() === color.hex();
}

function areaStyleOf(color: Color) {
  const hue = color.hue.toFixed(1);
  return {
    background: `linear-gradient(to top,rgb(0 0 0),rgb(0 0 0 / 0)),linear-gradient(to right,rgb(255 255 255),hsl(${hue} 100% 50%))`,
  };
}

function areaThumbStyleOf(color: Color) {
  const left = color.saturation * 100;
  const top = 100 - color.value * 100;
  return {
    left: `${left.toFixed(2)}%`,
    top: `${top.toFixed(2)}%`,
    backgroundColor: color.withAlpha(1).css(),
  };
}

function areaTextOf(color: Color) {
  const saturation = percentOf(color.saturation);
  const brightness = percentOf(color.value);
  return `Saturation ${saturation} percent, brightness ${brightness} percent`;
}

function trackStyleOf(track: string) {
  return { '--track': track } as React.CSSProperties;
}

function alphaTrackOf(color: Color) {
  const solid = color.withAlpha(1).css();
  const clear = color.withAlpha(0).css();
  return `linear-gradient(to right,${clear},${solid}),${CHECKER}`;
}

function swatchStyleOf(color: Color) {
  const fill = color.css();
  return {
    background: `linear-gradient(${fill},${fill}),${CHECKER}`,
    color: color.ink(),
  };
}

function stepOf(isLarge: boolean) {
  if (isLarge) {
    return LARGE_STEP;
  }
  return FINE_STEP;
}

function placedAt(color: Color, x: number, y: number) {
  const saturation = clampedShareOf(x);
  const value = 1 - clampedShareOf(y);
  return new Color(color.hue, saturation, value, color.alpha);
}

function movedByKey(color: Color, key: string, isLarge: boolean) {
  const step = stepOf(isLarge);
  const x = color.saturation;
  const y = 1 - color.value;
  switch (key) {
    case 'ArrowRight':
      return placedAt(color, x + step, y);
    case 'ArrowLeft':
      return placedAt(color, x - step, y);
    case 'ArrowUp':
      return placedAt(color, x, y - step);
    case 'ArrowDown':
      return placedAt(color, x, y + step);
    case 'Home':
      return placedAt(color, 0, y);
    case 'End':
      return placedAt(color, 1, y);
    default:
      return null;
  }
}

type ColorControlProps = {
  value: Color;
  onValueChange: (value: Color) => void;
};

function ColorArea({
  value,
  onValueChange,
  className,
}: ColorControlProps & { className?: string }) {
  function place(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    onValueChange(placedAt(value, x, y));
  }

  function press(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) {
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    place(event);
  }

  function follow(event: PointerEvent<HTMLDivElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      place(event);
    }
  }

  function pressKey(event: KeyboardEvent) {
    const moved = movedByKey(value, event.key, event.shiftKey);
    if (!moved) {
      return;
    }
    event.preventDefault();
    onValueChange(moved);
  }

  return (
    <div
      data-slot='color-area'
      role='slider'
      tabIndex={0}
      aria-label='Saturation and brightness'
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percentOf(value.saturation)}
      aria-valuetext={areaTextOf(value)}
      className={cn(AREA, className)}
      style={areaStyleOf(value)}
      onPointerDown={press}
      onPointerMove={follow}
      onKeyDown={pressKey}
    >
      <span className={AREA_THUMB} style={areaThumbStyleOf(value)} />
    </div>
  );
}

function HueSlider({ value, onValueChange }: ColorControlProps) {
  return (
    <div style={trackStyleOf(HUE_TRACK)}>
      <Slider
        className={TRACK}
        value={value.hue}
        max={359}
        thumbLabels={['Hue']}
        onValueChange={(hue) => onValueChange(value.withHue(Number(hue)))}
      />
    </div>
  );
}

function AlphaSlider({ value, onValueChange }: ColorControlProps) {
  function change(percent: number | readonly number[]) {
    const alpha = Number(percent) / 100;
    onValueChange(value.withAlpha(alpha));
  }

  return (
    <div style={trackStyleOf(alphaTrackOf(value))}>
      <Slider
        className={TRACK}
        value={percentOf(value.alpha)}
        thumbLabels={['Opacity']}
        onValueChange={change}
      />
    </div>
  );
}

type DraftFieldProps = {
  label: string;
  text: string;
  /** Tells whether the typed text is a value the field can take. */
  accept: (text: string) => boolean;
};

function DraftField({ label, text, accept }: DraftFieldProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const [isRefused, setIsRefused] = useState(false);

  function change(next: string) {
    setDraft(next);
    setIsRefused(!accept(next));
  }

  function settle() {
    setDraft(null);
    setIsRefused(false);
  }

  function pressKey(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      event.preventDefault();
      settle();
    }
  }

  return (
    <Field invalid={isRefused} className='min-w-0 flex-1 gap-1'>
      <FieldLabel className='text-muted-foreground truncate text-xs font-normal'>
        {label}
      </FieldLabel>
      <Input
        className='tabular-nums'
        value={draft ?? text}
        autoComplete='off'
        spellCheck={false}
        onValueChange={change}
        onBlur={settle}
        onKeyDown={pressKey}
      />
    </Field>
  );
}

function ColorFields({ value, onValueChange }: ColorControlProps) {
  const [format, setFormat] = useState<ColorFormat>('hex');
  const texts = colorTextsOf(format, value);

  function acceptAt(index: number, text: string) {
    const next = changedOf(format, value, index, text);
    if (!next) {
      return false;
    }
    onValueChange(next);
    return true;
  }

  return (
    <div className='flex flex-col gap-2'>
      <Segments
        label='Color format'
        value={format}
        segments={FORMATS}
        onValueChange={setFormat}
      />
      <div className='flex gap-2'>
        {FORMAT_LABELS[format].map((label, index) => (
          <DraftField
            key={label}
            label={label}
            text={texts[index]}
            accept={(text) => acceptAt(index, text)}
          />
        ))}
      </div>
    </div>
  );
}

type ColorSwatchProps = {
  /** Hexadecimal text, such as `#4F46E5`. Nothing is drawn when it cannot be read. */
  color: string;
  isSelected: boolean;
  onPick: (color: Color) => void;
  label?: string;
  className?: string;
};

function ColorSwatch({
  color,
  isSelected,
  onPick,
  label = `Use ${color}`,
  className,
}: ColorSwatchProps) {
  const parsed = Color.parse(color);
  if (!parsed) {
    return null;
  }

  return (
    <button
      type='button'
      aria-label={label}
      aria-pressed={isSelected}
      className={cn(SWATCH, className)}
      style={swatchStyleOf(parsed)}
      onClick={() => onPick(parsed)}
    >
      {isSelected && (
        <CheckIcon className='transition-[opacity,scale] duration-150 motion-reduce:transition-none starting:scale-60 starting:opacity-0' />
      )}
    </button>
  );
}

type ColorSwatchesProps = {
  colors: readonly string[];
  value: Color;
  onPick: (color: Color) => void;
  label?: string;
};

function ColorSwatches({
  colors,
  value,
  onPick,
  label = 'Swatches',
}: ColorSwatchesProps) {
  return (
    <div role='group' aria-label={label} className='flex flex-wrap gap-2'>
      {colors.map((color) => (
        <ColorSwatch
          key={color}
          color={color}
          isSelected={isSamePaint(value, color)}
          onPick={onPick}
        />
      ))}
    </div>
  );
}

type ColorPickerProps = ColorControlProps & {
  swatches?: readonly string[];
  showAlpha?: boolean;
  showFields?: boolean;
  className?: string;
};

function ColorPicker({
  value,
  onValueChange,
  swatches = [],
  showAlpha = true,
  showFields = true,
  className,
}: ColorPickerProps) {
  const hasSwatches = swatches.length > 0;

  return (
    <div data-slot='color-picker' className={cn(PICKER, className)}>
      <ColorArea value={value} onValueChange={onValueChange} />
      <div className='px-2'>
        <HueSlider value={value} onValueChange={onValueChange} />
        {showAlpha && (
          <AlphaSlider value={value} onValueChange={onValueChange} />
        )}
      </div>
      {showFields && (
        <ColorFields value={value} onValueChange={onValueChange} />
      )}
      {hasSwatches && (
        <ColorSwatches colors={swatches} value={value} onPick={onValueChange} />
      )}
    </div>
  );
}

export {
  AlphaSlider,
  Color,
  ColorArea,
  ColorFields,
  ColorPicker,
  ColorSwatch,
  ColorSwatches,
  HueSlider,
  colorTextsOf,
  type ColorFormat,
  type ColorPickerProps,
  type ColorSwatchProps,
};
