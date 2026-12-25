'use client';

import { useId, useState, type KeyboardEvent } from 'react';

import {
  LeafIcon,
  MapPinIcon,
  PackageIcon,
  SunIcon,
  TruckIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { scrollToStart } from '@/registry/ndeko/ui/page-moves';

import { FIRST_READING, follow, sectionIdOf } from './_parts/reading';

const SCENES = [
  {
    name: 'Morning',
    title: 'Up before the gulls',
    text: 'The first oven is lit at four. By six there is bread on every shelf.',
    wash: 'bg-chart-1/10',
    icon: SunIcon,
  },
  {
    name: 'Bread',
    title: 'Six loaves, no more',
    text: 'We bake a short list and bake it every day, so each one gets our full attention.',
    wash: 'bg-chart-2/10',
    icon: PackageIcon,
  },
  {
    name: 'Grain',
    title: 'From eleven kilometres away',
    text: 'One mill, two farmers, and a field you can see from the shop door on a clear day.',
    wash: 'bg-chart-3/10',
    icon: LeafIcon,
  },
  {
    name: 'Delivery',
    title: 'At your door by eight',
    text: 'The van does the coast road first, then the hill. Order before nine in the evening.',
    wash: 'bg-chart-4/10',
    icon: TruckIcon,
  },
  {
    name: 'Visit',
    title: 'Come and taste',
    text: 'Harbor Row 14, every day but Monday. The end piece of the rye is free.',
    wash: 'bg-primary/10',
    icon: MapPinIcon,
  },
];

const FRAME =
  'hairline-ring ring-border relative h-[26rem] w-full min-w-0 max-w-4xl overflow-hidden rounded-xl';

const SCROLLER =
  'focus-visible:inset-ring-ring/40 h-full snap-y snap-mandatory overflow-y-auto overscroll-contain outline-none focus-visible:inset-ring-2';

const SCENE =
  'flex h-[26rem] snap-start flex-col justify-end gap-3 p-6 pr-16 sm:p-10 sm:pr-40';

const DOT_BUTTON =
  'group/dot focus-visible:ring-ring/40 flex h-7 cursor-pointer items-center justify-end gap-2.5 rounded-full px-2 outline-none focus-visible:ring-[3px]';

const DOT =
  'bg-foreground/25 group-hover/dot:bg-foreground/50 group-aria-[current=true]/dot:bg-primary block size-2 rounded-full transition-[background-color,scale] duration-200 ease-(--ease-out-strong) group-aria-[current=true]/dot:scale-150 motion-reduce:transition-colors';

const DOT_NAME =
  'translate-x-1 text-xs font-medium opacity-0 transition-[opacity,translate] duration-150 group-hover/dot:translate-x-0 group-hover/dot:opacity-100 group-focus-visible/dot:translate-x-0 group-focus-visible/dot:opacity-100 group-aria-[current=true]/dot:translate-x-0 group-aria-[current=true]/dot:opacity-100 max-sm:hidden';

function currentOf(isCurrent: boolean) {
  if (isCurrent) {
    return 'true';
  }
  return undefined;
}

function neighbourOf(index: number, key: string) {
  const last = SCENES.length - 1;
  switch (key) {
    case 'ArrowUp':
      return Math.max(index - 1, 0);
    case 'ArrowDown':
      return Math.min(index + 1, last);
    case 'Home':
      return 0;
    case 'End':
      return last;
    default:
      return null;
  }
}

export default function Scrollspy03() {
  const base = useId();
  const [reading, setReading] = useState(FIRST_READING);

  function goTo(index: number) {
    scrollToStart(base, sectionIdOf(base, index), 0);
  }

  function pressKey(event: KeyboardEvent) {
    const next = neighbourOf(reading.index, event.key);
    if (next === null) {
      return;
    }
    event.preventDefault();
    goTo(next);
  }

  return (
    <div className={FRAME} onKeyDown={pressKey}>
      <div
        id={base}
        tabIndex={0}
        role='region'
        aria-label='About the bakery'
        className={SCROLLER}
        onScroll={(event) => follow(event.currentTarget, setReading)}
      >
        {SCENES.map(({ name, title, text, wash, icon: Icon }, index) => (
          <section
            key={name}
            id={sectionIdOf(base, index)}
            aria-label={name}
            className={cn(SCENE, wash)}
          >
            <span
              data-section=''
              className='chip-3d mb-auto flex size-12 items-center justify-center rounded-xl [&_svg]:size-6'
            >
              <Icon />
            </span>
            <h3 className='text-3xl font-semibold text-balance sm:text-4xl'>
              {title}
            </h3>
            <p className='text-muted-foreground max-w-md text-sm text-pretty'>
              {text}
            </p>
          </section>
        ))}
      </div>
      <nav
        aria-label='Sections'
        className='absolute inset-y-0 right-2 flex flex-col items-stretch justify-center gap-0.5 sm:right-4'
      >
        {SCENES.map(({ name }, index) => (
          <button
            key={name}
            type='button'
            aria-label={name}
            aria-current={currentOf(index === reading.index)}
            className={DOT_BUTTON}
            onClick={() => goTo(index)}
          >
            <span aria-hidden='true' className={DOT_NAME}>
              {name}
            </span>
            <span aria-hidden='true' className={DOT} />
          </button>
        ))}
      </nav>
    </div>
  );
}
