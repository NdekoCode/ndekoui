'use client';

import { useState } from 'react';

import { HomeIcon, SlidersIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/registry/ndeko/ui/drawer';
import { EmptyState } from '@/registry/ndeko/ui/empty-state';
import { MeshTile } from '@/registry/ndeko/ui/mesh-tile';
import { Slider } from '@/registry/ndeko/ui/slider';
import { Switch } from '@/registry/ndeko/ui/switch';

const CARD =
  'bg-card hairline-ring ring-border flex w-full min-w-0 max-w-md flex-col gap-3 rounded-xl p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const BAR = 'flex-1 rounded-t-sm transition-[background-color] duration-150';

const OPTION =
  'hairline-ring ring-border hover:bg-foreground/5 focus-visible:ring-ring/25 h-8 cursor-pointer rounded-full px-3 text-[13px] transition-colors duration-150 outline-none focus-visible:ring-[3px]';

const OPTION_ON = 'bg-primary/10 text-primary-ink ring-primary/40';

const KINDS = ['Studio', 'Cabin', 'House'];

const TOP_PRICE = 240;

const LOWEST_PRICE = 60;

const PRICE_STEP = 20;

const STAYS = [
  {
    name: 'Fern Studio',
    kind: 'Studio',
    price: 72,
    hasKitchen: true,
  },
  {
    name: 'Copper Attic',
    kind: 'Studio',
    price: 95,
    hasKitchen: false,
  },
  {
    name: 'Pine Ridge Cabin',
    kind: 'Cabin',
    price: 118,
    hasKitchen: true,
  },
  {
    name: 'Lake Hut',
    kind: 'Cabin',
    price: 84,
    hasKitchen: false,
  },
  {
    name: 'Orchard House',
    kind: 'House',
    price: 210,
    hasKitchen: true,
  },
  {
    name: 'The Boat Shed',
    kind: 'Cabin',
    price: 146,
    hasKitchen: true,
  },
  {
    name: 'Garden Loft',
    kind: 'Studio',
    price: 104,
    hasKitchen: true,
  },
  {
    name: 'Stone Farm',
    kind: 'House',
    price: 178,
    hasKitchen: true,
  },
];

type Stay = (typeof STAYS)[number];

type Filters = {
  kinds: readonly string[];
  topPrice: number;
  needsKitchen: boolean;
};

const NO_FILTERS: Filters = {
  kinds: [],
  topPrice: TOP_PRICE,
  needsKitchen: false,
};

const BAR_COUNT = (TOP_PRICE - LOWEST_PRICE) / PRICE_STEP;

const BARS = Array.from({ length: BAR_COUNT }, (_, index) => {
  const start = LOWEST_PRICE + index * PRICE_STEP;
  const end = start + PRICE_STEP;
  const inside = STAYS.filter(({ price }) => price >= start && price < end);
  return { end, count: inside.length };
});

function toggledOf(kinds: readonly string[], kind: string) {
  if (kinds.includes(kind)) {
    return kinds.filter((listed) => listed !== kind);
  }
  return [...kinds, kind];
}

function accepts({ kinds, topPrice, needsKitchen }: Filters, stay: Stay) {
  const isKind = kinds.length === 0 || kinds.includes(stay.kind);
  const isAffordable = stay.price <= topPrice;
  const isEquipped = stay.hasKitchen || !needsKitchen;
  return isKind && isAffordable && isEquipped;
}

function resultsOf(filters: Filters) {
  return STAYS.filter((stay) => accepts(filters, stay));
}

function filterCountOf({ kinds, topPrice, needsKitchen }: Filters) {
  const hasPrice = topPrice < TOP_PRICE;
  return kinds.length + Number(hasPrice) + Number(needsKitchen);
}

function showLabelOf(count: number) {
  if (count === 0) {
    return 'No stay matches';
  }
  return `Show ${countOf(count, 'stay')}`;
}

function triggerLabelOf(count: number) {
  if (count === 0) {
    return 'Filters';
  }
  return `Filters, ${count}`;
}

function barStyleOf(count: number) {
  const height = 12 + count * 40;
  return { height: `${height}%` };
}

function barToneOf(isInside: boolean) {
  if (isInside) {
    return 'bg-primary/60';
  }
  return 'bg-foreground/10';
}

export default function Drawer03() {
  const [applied, setApplied] = useState(NO_FILTERS);
  const [draft, setDraft] = useState(NO_FILTERS);
  const results = resultsOf(applied);
  const found = resultsOf(draft).length;

  function change(next: Partial<Filters>) {
    setDraft({ ...draft, ...next });
  }

  function changeOpen(isOpen: boolean) {
    if (isOpen) {
      setDraft(applied);
    }
  }

  return (
    <section aria-label='Stays' className={CARD}>
      <div className='flex items-center justify-between gap-3'>
        <div>
          <h3 className='text-sm font-medium'>Stays near Vellin Lake</h3>
          <p
            aria-live='polite'
            className='text-muted-foreground text-xs tabular-nums'
          >
            {countOf(results.length, 'stay')}
          </p>
        </div>
        <Drawer onOpenChange={changeOpen}>
          <DrawerTrigger render={<Button variant='outline' />}>
            <SlidersIcon />
            {triggerLabelOf(filterCountOf(applied))}
          </DrawerTrigger>
          <DrawerContent className='max-w-md'>
            <DrawerHeader>
              <DrawerTitle>Filter the stays</DrawerTitle>
              <DrawerDescription>
                Nothing changes in the list until you press Show.
              </DrawerDescription>
            </DrawerHeader>
            <DrawerBody className='flex flex-col gap-6'>
              <fieldset className='flex flex-col gap-2'>
                <legend className='mb-2 text-[13px] font-medium'>
                  Kind of place
                </legend>
                <div className='flex flex-wrap gap-2'>
                  {KINDS.map((kind) => {
                    const isOn = draft.kinds.includes(kind);
                    return (
                      <button
                        key={kind}
                        type='button'
                        aria-pressed={isOn}
                        className={cn(OPTION, isOn && OPTION_ON)}
                        onClick={() =>
                          change({ kinds: toggledOf(draft.kinds, kind) })
                        }
                      >
                        {kind}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              <div className='flex flex-col'>
                <div className='mb-2 flex justify-between text-[13px]'>
                  <span className='font-medium'>Price per night</span>
                  <span className='tabular-nums'>
                    {`Up to $${draft.topPrice}`}
                  </span>
                </div>
                <div
                  aria-hidden='true'
                  className='mb-3 flex h-14 items-end gap-0.5'
                >
                  {BARS.map(({ end, count }) => (
                    <span
                      key={end}
                      className={cn(BAR, barToneOf(end <= draft.topPrice))}
                      style={barStyleOf(count)}
                    />
                  ))}
                </div>
                <Slider
                  value={draft.topPrice}
                  min={LOWEST_PRICE}
                  max={TOP_PRICE}
                  step={PRICE_STEP}
                  thumbLabels={['Highest price per night']}
                  onValueChange={(next) => change({ topPrice: Number(next) })}
                />
              </div>
              <label className='flex items-center justify-between gap-3 text-[13px] font-medium'>
                Has a kitchen
                <Switch
                  checked={draft.needsKitchen}
                  onCheckedChange={(needsKitchen) => change({ needsKitchen })}
                />
              </label>
            </DrawerBody>
            <DrawerFooter>
              <DrawerClose
                render={<Button size='lg' />}
                disabled={found === 0}
                onClick={() => setApplied(draft)}
              >
                {showLabelOf(found)}
              </DrawerClose>
              <Button
                variant='ghost'
                size='lg'
                disabled={filterCountOf(draft) === 0}
                onClick={() => setDraft(NO_FILTERS)}
              >
                Clear the filters
              </Button>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </div>
      {results.length === 0 && (
        <EmptyState title='No stay matches' icon={<HomeIcon />}>
          <Button variant='outline' onClick={() => setApplied(NO_FILTERS)}>
            Clear the filters
          </Button>
        </EmptyState>
      )}
      <ul
        tabIndex={0}
        aria-label='Stays'
        className='focus-visible:ring-ring/25 grid max-h-72 grid-cols-2 gap-3 overflow-y-auto outline-none focus-visible:ring-[3px] focus-visible:ring-inset'
      >
        {results.map((stay) => (
          <li
            key={stay.name}
            className='min-w-0 transition-opacity duration-200 starting:opacity-0'
          >
            <MeshTile seed={stay.name} className='h-20 w-full rounded-lg' />
            <p className='mt-1.5 truncate text-[13px] font-medium'>
              {stay.name}
            </p>
            <p className='text-muted-foreground truncate text-xs tabular-nums'>
              {`${stay.kind}, $${stay.price} a night`}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
