import { useId, useState } from 'react';

import { Input } from '@/registry/ndeko/ui/input';
import { Slider } from '@/registry/ndeko/ui/slider';

import { PAINTS } from './data';
import { holdTyping } from './dom';
import { setField, setPaint, type Field } from './model';
import type { Store } from './store';

const SWATCH =
  'has-checked:ring-primary has-focus-visible:ring-ring relative grid size-8 cursor-pointer place-items-center rounded-full ring-2 ring-transparent transition-[box-shadow,scale] duration-150 active:scale-[0.94] motion-reduce:active:scale-100';

const DOT =
  'size-6 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12)] dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.16)]';

const FIELD_NAMES: Record<Field, string> = {
  x: 'X',
  y: 'Y',
  width: 'Width',
  height: 'Height',
};

const DIRECTIONS: Record<string, number | undefined> = {
  ArrowUp: 1,
  ArrowDown: -1,
};

function stepSizeOf(event: React.KeyboardEvent) {
  if (event.shiftKey) {
    return 10;
  }
  return 1;
}

const WHOLE_NUMBER = /^[+-]?\d+$/;

type NumberInputProps = {
  store: Store;
  field: Field;
  value: number;
};

export function NumberInput({ store, field, value }: NumberInputProps) {
  const [typed, setTyped] = useState<string | null>(null);
  const whole = Math.round(value);

  function change(text: string) {
    const trimmed = text.trim();
    setTyped(text);
    if (WHOLE_NUMBER.test(trimmed)) {
      store.act((studio) => setField(studio, field, Number(trimmed)));
    }
  }

  function press(event: React.KeyboardEvent) {
    holdTyping(event);
    const direction = DIRECTIONS[event.key];
    if (!direction) {
      return;
    }
    const next = whole + direction * stepSizeOf(event);
    event.preventDefault();
    setTyped(null);
    store.act((studio) => setField(studio, field, next));
  }

  return (
    <label className='flex items-center gap-2'>
      <span className='text-muted-foreground w-11 shrink-0 text-xs'>
        {FIELD_NAMES[field]}
      </span>
      <Input
        inputMode='numeric'
        className='h-8 min-w-0 flex-1 tabular-nums'
        value={typed ?? String(whole)}
        onValueChange={change}
        onKeyDown={press}
        onBlur={() => setTyped(null)}
      />
    </label>
  );
}

type RangeFieldProps = {
  label: string;
  value: number;
  max: number;
  unit: string;
  onChange: (value: number) => void;
};

export function RangeField({
  label,
  value,
  max,
  unit,
  onChange,
}: RangeFieldProps) {
  function change(next: number | readonly number[]) {
    if (typeof next === 'number') {
      onChange(next);
    }
  }

  return (
    <div className='flex flex-col gap-2'>
      <div className='flex items-center justify-between text-xs'>
        <span className='text-muted-foreground'>{label}</span>
        <span className='tabular-nums'>{`${Math.round(value)}${unit}`}</span>
      </div>
      <Slider
        className='px-2'
        value={value}
        max={max}
        thumbLabels={[label]}
        onValueChange={change}
      />
    </div>
  );
}

type PaintFieldProps = {
  store: Store;
  chosen?: number;
};

export function PaintField({ store, chosen }: PaintFieldProps) {
  const name = useId();

  return (
    <fieldset>
      <legend className='text-muted-foreground mb-2 text-xs'>Fill</legend>
      <div className='-mx-0.5 grid w-fit grid-cols-4 gap-1'>
        {PAINTS.map((paint, index) => (
          <label key={paint.name} className={SWATCH} title={paint.name}>
            <input
              type='radio'
              name={name}
              className='sr-only'
              aria-label={paint.name}
              checked={chosen === index}
              onChange={() => store.act((studio) => setPaint(studio, index))}
              onKeyDown={holdTyping}
            />
            <span className={DOT} style={{ backgroundColor: paint.value }} />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
