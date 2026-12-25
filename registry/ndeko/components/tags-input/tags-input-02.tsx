'use client';

import { useState } from 'react';

import { RestaurantIcon } from '@/registry/ndeko/lib/icons';
import { countOf } from '@/registry/ndeko/lib/words';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { EmptyState } from '@/registry/ndeko/ui/empty-state';
import { TagsInput } from '@/registry/ndeko/ui/tags-input';

const FRAME =
  'bg-background hairline-ring ring-border flex w-full min-w-0 max-w-lg flex-col gap-1 rounded-2xl p-1';

const LIST =
  'bg-card hairline-ring ring-border min-h-72 rounded-xl p-2 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

type Dish = {
  name: string;
  minutes: number;
  needs: string[];
};

const DISHES: Dish[] = [
  {
    name: 'Tomato and white bean stew',
    minutes: 35,
    needs: ['tomato', 'white beans', 'onion', 'garlic'],
  },
  {
    name: 'Leek omelette',
    minutes: 15,
    needs: ['eggs', 'leek', 'butter'],
  },
  {
    name: 'Lemon rice with peas',
    minutes: 25,
    needs: ['rice', 'lemon', 'peas', 'onion'],
  },
  {
    name: 'Garlic mushrooms on toast',
    minutes: 12,
    needs: ['mushrooms', 'garlic', 'bread', 'butter'],
  },
  {
    name: 'Chickpea salad',
    minutes: 10,
    needs: ['chickpeas', 'lemon', 'tomato', 'onion'],
  },
  {
    name: 'Onion tart',
    minutes: 55,
    needs: ['onion', 'eggs', 'flour', 'butter'],
  },
];

const FIRST_HAVE = ['Onion', 'Garlic', 'Tomato'];

const PANTRY = [...new Set(DISHES.flatMap((dish) => dish.needs))];

type Match = {
  dish: Dish;
  missing: string[];
};

function matchOf(dish: Dish, have: string[]): Match {
  const held = have.map((name) => name.toLowerCase());
  const missing = dish.needs.filter((need) => !held.includes(need));
  return { dish, missing };
}

function matchesOf(have: string[]) {
  const matches = DISHES.map((dish) => matchOf(dish, have));
  const started = matches.filter(
    ({ dish, missing }) => missing.length < dish.needs.length
  );
  return started.sort(
    (first, second) => first.missing.length - second.missing.length
  );
}

function buyTextOf(missing: string[]) {
  if (missing.length === 0) {
    return 'You have everything';
  }
  return `Buy ${missing.join(', ')}`;
}

function toneOf(missing: string[]) {
  if (missing.length === 0) {
    return 'success';
  }
  return 'secondary';
}

function missingLabelOf(missing: string[]) {
  if (missing.length === 0) {
    return 'Ready';
  }
  return `${missing.length} missing`;
}

export default function TagsInput02() {
  const [have, setHave] = useState(FIRST_HAVE);
  const matches = matchesOf(have);
  const isEmpty = matches.length === 0;
  const found = countOf(matches.length, 'dish', 'dishes');

  return (
    <section aria-label='Cook with what you have' className={FRAME}>
      <div className='p-3'>
        <TagsInput
          label='What is in the kitchen'
          placeholder='Add an ingredient'
          value={have}
          suggestions={PANTRY}
          onValueChange={setHave}
        />
      </div>
      <div className={LIST}>
        <p
          aria-live='polite'
          className='text-muted-foreground px-2 py-1 text-xs tabular-nums'
        >
          {found} you can start
        </p>
        {isEmpty && (
          <EmptyState
            title='No dish uses these'
            description='Try onion, eggs or lemon.'
            icon={<RestaurantIcon />}
          >
            <Button variant='outline' onClick={() => setHave(FIRST_HAVE)}>
              Start from the basics
            </Button>
          </EmptyState>
        )}
        <ul>
          {matches.map(({ dish, missing }) => (
            <li
              key={dish.name}
              className='flex items-center gap-3 px-2 py-2 transition-opacity duration-200 starting:opacity-0'
            >
              <div className='min-w-0 flex-1'>
                <p className='truncate text-[13px] font-medium'>{dish.name}</p>
                <p className='text-muted-foreground truncate text-xs'>
                  {buyTextOf(missing)}
                </p>
              </div>
              <span className='text-muted-foreground shrink-0 text-xs tabular-nums'>
                {dish.minutes} min
              </span>
              <Badge variant={toneOf(missing)}>{missingLabelOf(missing)}</Badge>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
