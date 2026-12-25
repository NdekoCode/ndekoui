'use client';

import { useState } from 'react';

import { Button } from '@/registry/ndeko/ui/button';
import { Checkbox } from '@/registry/ndeko/ui/checkbox';
import { NumberField } from '@/registry/ndeko/ui/number-field';

type Ingredient = {
  name: string;
  amount: number;
  unit: 'g' | 'ml';
};

const CARD =
  'bg-card hairline-ring ring-border flex w-full min-w-0 max-w-sm flex-col gap-4 rounded-xl p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const ROW =
  'group flex h-9 items-center gap-3 text-[13px] has-data-checked:opacity-50 transition-opacity duration-150';

const FIRST_LOAVES = 2;

const GRAMS_PER_LOAF = 820;

const LOAVES_PER_ROUND = 4;

const INGREDIENTS: Ingredient[] = [
  { name: 'Strong white flour', amount: 450, unit: 'g' },
  { name: 'Rye flour', amount: 50, unit: 'g' },
  { name: 'Water at 28 degrees', amount: 350, unit: 'ml' },
  { name: 'Sourdough starter', amount: 100, unit: 'g' },
  { name: 'Sea salt', amount: 9.5, unit: 'g' },
];

const LARGE_UNIT = { g: 'kg', ml: 'l' };

function amountTextOf({ amount, unit }: Ingredient, loaves: number) {
  const total = amount * loaves;
  if (total >= 1000) {
    const thousands = total / 1000;
    return `${thousands.toFixed(2)} ${LARGE_UNIT[unit]}`;
  }
  const rounded = Math.round(total * 2) / 2;
  return `${rounded} ${unit}`;
}

function ovenTextOf(loaves: number) {
  const rounds = Math.ceil(loaves / LOAVES_PER_ROUND);
  const kilos = (loaves * GRAMS_PER_LOAF) / 1000;
  const weight = `${kilos.toFixed(1)} kg of bread`;
  if (rounds <= 1) {
    return `${weight}, all in one oven round.`;
  }
  return `${weight}, ${rounds} oven rounds of four loaves.`;
}

function statusOf(isReady: boolean, loaves: number) {
  if (isReady) {
    return 'Everything is weighed, start mixing.';
  }
  return ovenTextOf(loaves);
}

export default function NumberField02() {
  const [loaves, setLoaves] = useState(FIRST_LOAVES);
  const [weighed, setWeighed] = useState<string[]>([]);
  const isReady = weighed.length === INGREDIENTS.length;

  const changeLoaves = (next: number | null) => {
    setLoaves(next ?? 1);
    setWeighed([]);
  };

  const check = (name: string, isChecked: boolean) => {
    setWeighed((current) => {
      const others = current.filter((listed) => listed !== name);
      if (!isChecked) {
        return others;
      }
      return [...others, name];
    });
  };

  return (
    <section aria-label='Recipe' className={CARD}>
      <div className='flex items-end justify-between gap-4'>
        <div className='min-w-0'>
          <h3 className='text-sm font-medium'>Country loaf</h3>
          <p className='text-muted-foreground text-xs'>
            Ferment 5 hours, bake 45 minutes
          </p>
        </div>
        <NumberField
          label='Loaves'
          className='w-28 shrink-0'
          value={loaves}
          min={1}
          max={24}
          onValueChange={changeLoaves}
        />
      </div>
      <ul className='flex flex-col'>
        {INGREDIENTS.map((ingredient) => (
          <li key={ingredient.name}>
            <label className={ROW}>
              <Checkbox
                checked={weighed.includes(ingredient.name)}
                onCheckedChange={(next) => check(ingredient.name, next)}
              />
              <span className='min-w-0 flex-1 truncate'>{ingredient.name}</span>
              <span className='font-medium tabular-nums'>
                {amountTextOf(ingredient, loaves)}
              </span>
            </label>
          </li>
        ))}
      </ul>
      <div className='flex items-center justify-between gap-3'>
        <p
          aria-live='polite'
          className='text-muted-foreground text-xs text-pretty tabular-nums'
        >
          {statusOf(isReady, loaves)}
        </p>
        {isReady && (
          <Button variant='outline' onClick={() => setWeighed([])}>
            Weigh again
          </Button>
        )}
      </div>
    </section>
  );
}
