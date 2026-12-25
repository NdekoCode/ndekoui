'use client';

import { useRef, useState } from 'react';

import { ClockIcon, ListTreeIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf, wordsOf } from '@/registry/ndeko/lib/words';

import { CARD } from './_parts/surface';

const WORDS_PER_MINUTE = 200;

const OFFSET = 48;

const SPACE_ABOVE = 20;

const PAGE =
  'relative h-96 overflow-y-auto scroll-smooth px-6 py-5 motion-reduce:scroll-auto';

const ENTRY =
  'text-muted-foreground hover:text-foreground focus-visible:ring-ring/25 flex w-full cursor-pointer items-baseline gap-2 rounded-md px-2 py-1.5 text-left text-[13px] outline-none transition-colors duration-150 focus-visible:ring-[3px] data-nested:pl-5 aria-current:bg-foreground/[0.06] aria-current:text-foreground';

type Section = {
  title: string;
  isNested?: boolean;
  body: string;
};

const SECTIONS: readonly Section[] = [
  {
    title: 'Why we keep a compost',
    body: 'A garden throws away more than it eats. Leaves, stems, coffee from the kitchen and the last of the beans all go to the same corner, and by the next spring they are soil again. We tried buying bags for two seasons. The bags were heavy, the soil was poor, and the bill came every month.',
  },
  {
    title: 'What goes in',
    body: 'Anything that grew, cut small. Mix one bucket of green with two buckets of brown: grass and peelings on one side, dry leaves and cardboard on the other. The pile should feel like a sponge that somebody has already squeezed.',
  },
  {
    title: 'Green, for heat',
    isNested: true,
    body: 'Peelings, coffee, fresh weeds without seeds. They wake the pile up in a day or two. Too much of them and it smells, which means it needs leaves and air.',
  },
  {
    title: 'Brown, for air',
    isNested: true,
    body: 'Dry leaves, straw, torn cardboard without tape. Keep a full bag next to the pile through the winter, because nothing brown falls from the trees in May.',
  },
  {
    title: 'Turning the pile',
    body: 'Once a week in summer, once a month when it is cold. Move the outside to the middle with the long fork. If steam comes out, it is working. Two people do it in ten minutes, one person does it in thirty and complains.',
  },
  {
    title: 'When it is ready',
    body: 'It is dark, it crumbles, and it smells like a forest after rain. Sieve it on a dry day and spread two fingers of it around the plants. What stays in the sieve starts the next pile.',
  },
];

const ALL_TEXT = SECTIONS.map((section) => section.body).join(' ');

const TOTAL_WORDS = wordsOf(ALL_TEXT).length;

function minutesOf(words: number) {
  const minutes = Math.ceil(words / WORDS_PER_MINUTE);
  return Math.max(minutes, 1);
}

function secondsTextOf(section: Section) {
  const words = wordsOf(section.body).length;
  const seconds = Math.floor((words * 60) / WORDS_PER_MINUTE);
  const rounded = Math.ceil(seconds / 5) * 5;
  return `${rounded} s`;
}

function leftTextOf(share: number) {
  if (share >= 1) {
    return 'Read to the end';
  }
  const words = Math.round(TOTAL_WORDS * (1 - share));
  return `About ${countOf(minutesOf(words), 'minute')} left`;
}

function shareOf({ scrollTop, scrollHeight, clientHeight }: HTMLElement) {
  const most = scrollHeight - clientHeight;
  if (most <= 0) {
    return 1;
  }
  return Math.min((scrollTop + 1) / most, 1);
}

function activeIn(page: HTMLElement, share: number) {
  const last = SECTIONS.length - 1;
  if (share >= 1) {
    return last;
  }
  let reached = 0;
  for (const [index, section] of Array.from(page.children).entries()) {
    reached += section.getBoundingClientRect().height;
    if (reached > page.scrollTop + OFFSET) {
      return index;
    }
  }
  return last;
}

function headingClassOf(section: Section) {
  if (section.isNested) {
    return 'text-sm font-semibold';
  }
  return 'text-base font-semibold';
}

export default function Editor08() {
  const page = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [share, setShare] = useState(0);

  function follow(event: React.UIEvent<HTMLElement>) {
    const nextShare = shareOf(event.currentTarget);
    setShare(nextShare);
    setActive(activeIn(event.currentTarget, nextShare));
  }

  function openSection(index: number) {
    const section = page.current?.children[index];
    if (section instanceof HTMLElement) {
      const top = Math.max(0, section.offsetTop - SPACE_ABOVE);
      page.current?.scrollTo({ top });
    }
  }

  return (
    <section
      aria-label='Document with an outline'
      className={cn(
        CARD,
        'grid w-full max-w-3xl overflow-hidden md:grid-cols-[1fr_14rem]'
      )}
    >
      <div className='min-w-0'>
        <div className='bg-foreground/[0.06] h-0.5'>
          <div
            className='bg-primary h-full origin-left'
            style={{ transform: `scaleX(${share.toFixed(3)})` }}
          />
        </div>
        <div
          ref={page}
          tabIndex={0}
          role='region'
          aria-label='Compost handbook'
          className={PAGE}
          onScroll={follow}
        >
          {SECTIONS.map((section) => (
            <section key={section.title} className='flex flex-col gap-2 pb-7'>
              <h3 className={headingClassOf(section)}>{section.title}</h3>
              <p className='text-muted-foreground text-sm leading-6'>
                {section.body}
              </p>
            </section>
          ))}
        </div>
      </div>
      <aside className='bg-foreground/[0.03] order-first flex flex-col gap-3 p-3 md:order-last'>
        <div className='text-muted-foreground flex items-center gap-1.5 px-2 pt-1 text-xs tabular-nums'>
          <ClockIcon className='size-3.5' />
          {countOf(minutesOf(TOTAL_WORDS), 'minute')},{' '}
          {countOf(TOTAL_WORDS, 'word')}
        </div>
        <nav aria-label='Outline' className='flex flex-col'>
          <h4 className='text-muted-foreground flex items-center gap-1.5 px-2 pb-1 text-xs'>
            <ListTreeIcon className='size-3.5' />
            Outline
          </h4>
          {SECTIONS.map((section, index) => {
            const isActive = index === active;
            return (
              <button
                key={section.title}
                type='button'
                className={ENTRY}
                data-nested={section.isNested}
                aria-current={isActive || undefined}
                onClick={() => openSection(index)}
              >
                <span className='min-w-0 flex-1 truncate'>{section.title}</span>
                <span className='text-muted-foreground shrink-0 text-xs tabular-nums'>
                  {secondsTextOf(section)}
                </span>
              </button>
            );
          })}
        </nav>
        <p className='text-muted-foreground mt-auto px-2 pb-1 text-xs tabular-nums'>
          {leftTextOf(share)}
        </p>
      </aside>
    </section>
  );
}
