'use client';

import { useId, useState } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import { scrollToStart } from '@/registry/ndeko/ui/page-moves';

import { FIRST_READING, TOP_GAP, follow, sectionIdOf } from './_parts/reading';

const PARTS = [
  {
    title: 'Before you start',
    isInner: false,
    text: 'A starter is flour and water that has learned to rise. Keep it in a glass jar, on a shelf where the warmth of the oven never reaches it.',
  },
  {
    title: 'Choose the flour',
    isInner: true,
    text: 'Rye wakes up faster than wheat and forgives a missed day. Buy small bags, because old flour makes a tired starter that smells of paste.',
  },
  {
    title: 'Weigh, never guess',
    isInner: true,
    text: 'Equal weights of flour and water give a paste that pours slowly from a spoon. A cup of flour can be a third heavier than the next one, so use a scale.',
  },
  {
    title: 'The first week',
    isInner: false,
    text: 'Feed it once a day at the same hour. On the third day it may go flat and smell sharp. That is the moment most people throw it away, and it is one feeding from working.',
  },
  {
    title: 'Signs of life',
    isInner: true,
    text: 'Look for a dome, then for small holes on the side of the glass. When it doubles in four hours, two days in a row, it can lift a loaf.',
  },
  {
    title: 'Keeping it going',
    isInner: false,
    text: 'In the cold room it needs one feeding a week. Take it out the evening before you bake, feed it, and leave it covered with a cloth.',
  },
  {
    title: 'When you travel',
    isInner: true,
    text: 'Spread a spoonful on baking paper, let it dry for a day, and break it into flakes. They keep for a year and wake up in warm water.',
  },
];

const FRAME =
  'bg-card hairline-ring ring-border grid h-[26rem] w-full min-w-0 max-w-3xl overflow-hidden rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)] sm:grid-cols-[1fr_13rem]';

const LINK =
  'text-muted-foreground hover:text-foreground focus-visible:ring-ring/40 aria-[current=location]:text-foreground flex h-8 w-full cursor-pointer items-center truncate rounded-md pr-2 text-left text-[13px] outline-none transition-colors duration-150 focus-visible:ring-[3px]';

const MARK =
  'bg-primary absolute top-1.5 left-0 h-5 w-0.5 rounded-full transition-transform duration-200 ease-(--ease-out-strong) motion-reduce:transition-none';

const LINK_PX = 32;

function indentOf(isInner: boolean) {
  if (isInner) {
    return 'pl-7';
  }
  return 'pl-3.5';
}

function headingClassOf(isInner: boolean) {
  if (isInner) {
    return 'text-sm font-medium';
  }
  return 'text-lg font-semibold';
}

function currentOf(isCurrent: boolean) {
  if (isCurrent) {
    return 'location';
  }
  return undefined;
}

export default function Scrollspy01() {
  const base = useId();
  const [reading, setReading] = useState(FIRST_READING);
  const markTop = reading.index * LINK_PX;

  return (
    <div className={FRAME}>
      <div
        id={base}
        tabIndex={0}
        role='region'
        aria-label='How to keep a starter'
        className='focus-visible:inset-ring-ring/40 min-h-0 overflow-y-auto overscroll-contain px-6 py-5 outline-none focus-visible:inset-ring-2'
        onScroll={(event) => follow(event.currentTarget, setReading)}
      >
        <article className='flex flex-col gap-6 pb-10'>
          {PARTS.map((part, index) => (
            <section
              key={part.title}
              id={sectionIdOf(base, index)}
              className='flex flex-col gap-1.5'
            >
              <h3 data-section='' className={headingClassOf(part.isInner)}>
                {part.title}
              </h3>
              <p className='text-muted-foreground text-sm leading-relaxed text-pretty'>
                {part.text}
              </p>
            </section>
          ))}
        </article>
      </div>
      <nav
        aria-label='On this page'
        className='hairline-l border-border hidden flex-col gap-2 p-4 sm:flex'
      >
        <p className='px-3.5 text-xs font-medium'>On this page</p>
        <div className='relative'>
          <span
            aria-hidden='true'
            className={MARK}
            style={{ transform: `translateY(${markTop}px)` }}
          />
          {PARTS.map((part, index) => (
            <button
              key={part.title}
              type='button'
              aria-current={currentOf(index === reading.index)}
              className={cn(LINK, indentOf(part.isInner))}
              onClick={() =>
                scrollToStart(base, sectionIdOf(base, index), TOP_GAP)
              }
            >
              {part.title}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
