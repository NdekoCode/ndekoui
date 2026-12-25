'use client';

import { useId, useState } from 'react';

import { ArrowUpIcon } from '@/registry/ndeko/lib/icons';
import { wordsOf } from '@/registry/ndeko/lib/words';
import { scrollToStart } from '@/registry/ndeko/ui/page-moves';

import { FIRST_READING, follow, sectionIdOf } from './_parts/reading';

const CHAPTERS = [
  {
    title: 'The road to the mill',
    text: 'The van leaves at four, when the only lights on the coast road are the ones over the harbor. Ines drives with the window down. She says the smell of the sea wakes the dough as well as the baker, and nobody has found a way to prove her wrong.',
  },
  {
    title: 'A door without a sign',
    text: 'The mill has no name outside. You find it by the noise, a slow knock like a boat against a pier. Inside, the flour hangs in the light and settles on every shoulder. The miller talks about rain the way other people talk about money.',
  },
  {
    title: 'Forty sacks',
    text: 'Forty sacks fit in the van if the last row stands up. Milo counts them twice, once going in and once in his head on the way back. Last winter the count was wrong by one, and the shop sold out by nine in the morning for a week.',
  },
  {
    title: 'The first oven',
    text: 'By six the first oven is at its heat. The loaves go in on long wooden boards, and for a few minutes nobody speaks. Then the crust begins to crackle, a sound like light steps on dry leaves, and the radio comes back on.',
  },
  {
    title: 'Opening',
    text: 'At seven someone is already waiting under the awning. It is usually the same person, with the same dog, asking the same question about the end piece of the rye. The answer has been yes for eleven years.',
  },
];

const WORDS_PER_MINUTE = 200;

const LONG_MINUTES = 6;

const RETURN_FROM = 0.12;

const FRAME =
  'bg-card hairline-ring ring-border relative flex h-[28rem] w-full min-w-0 max-w-xl flex-col overflow-hidden rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const BAR = 'bg-primary absolute inset-x-0 bottom-0 h-0.5 origin-left';

const RETURN =
  'surface-raised focus-visible:ring-ring/40 absolute right-4 bottom-4 flex h-9 cursor-pointer items-center gap-2 rounded-full pr-3.5 pl-1.5 text-xs font-medium tabular-nums outline-none transition-[opacity,translate] duration-200 ease-(--ease-out-strong) focus-visible:ring-[3px] starting:translate-y-3 starting:opacity-0 motion-reduce:transition-opacity';

const RING_LENGTH = 62.83;

function ringStyleOf(share: number) {
  const hidden = RING_LENGTH * (1 - share);
  return {
    strokeDasharray: RING_LENGTH,
    strokeDashoffset: hidden.toFixed(2),
  };
}

function leftTextOf(share: number) {
  const minutes = Math.ceil(LONG_MINUTES * (1 - share));
  if (minutes === 0) {
    return 'Finished';
  }
  return `${minutes} min left`;
}

function chapterTimeOf(text: string) {
  const words = wordsOf(text).length;
  const seconds = Math.floor((words * 60) / WORDS_PER_MINUTE);
  return `${seconds} seconds`;
}

export default function Scrollspy02() {
  const base = useId();
  const [reading, setReading] = useState(FIRST_READING);
  const { index: current, share } = reading;
  const percent = Math.round(share * 100);

  return (
    <div className={FRAME}>
      <header className='hairline-b border-border relative flex h-12 shrink-0 items-center gap-3 px-5'>
        <p className='min-w-0 flex-1 truncate text-[13px] font-medium'>
          {CHAPTERS[current].title}
        </p>
        <p className='text-muted-foreground shrink-0 text-xs tabular-nums'>
          {leftTextOf(share)}
        </p>
        <span
          role='progressbar'
          aria-label='Read so far'
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className='absolute inset-x-0 bottom-0 h-0.5'
        >
          <span
            className={BAR}
            style={{ transform: `scaleX(${share.toFixed(4)})` }}
          />
        </span>
      </header>
      <div
        id={base}
        tabIndex={0}
        role='region'
        aria-label='Story'
        className='focus-visible:inset-ring-ring/40 min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-8 outline-none focus-visible:inset-ring-2 sm:px-10'
        onScroll={(event) => follow(event.currentTarget, setReading)}
      >
        <article className='flex flex-col gap-8 pb-12'>
          <h2 className='text-2xl font-semibold text-balance'>
            Bread before the town wakes
          </h2>
          {CHAPTERS.map((chapter, index) => (
            <section
              key={chapter.title}
              id={sectionIdOf(base, index)}
              className='flex flex-col gap-2'
            >
              <h3 data-section='' className='text-base font-semibold'>
                {chapter.title}
              </h3>
              <p className='text-muted-foreground text-xs'>
                {chapterTimeOf(chapter.text)}
              </p>
              <p className='text-[15px] leading-7 text-pretty'>
                {chapter.text}
              </p>
            </section>
          ))}
        </article>
      </div>
      {share > RETURN_FROM && (
        <button
          type='button'
          aria-label='Back to the top'
          className={RETURN}
          onClick={() => scrollToStart(base, sectionIdOf(base, 0), 200)}
        >
          <span className='relative flex size-6 items-center justify-center'>
            <svg
              aria-hidden='true'
              viewBox='0 0 24 24'
              className='absolute inset-0 size-full -rotate-90'
            >
              <circle
                cx='12'
                cy='12'
                r='10'
                fill='none'
                strokeWidth='2'
                className='stroke-foreground/10'
              />
              <circle
                cx='12'
                cy='12'
                r='10'
                fill='none'
                strokeWidth='2'
                strokeLinecap='round'
                className='stroke-primary'
                style={ringStyleOf(share)}
              />
            </svg>
            <ArrowUpIcon className='size-3' />
          </span>
          {percent}%
        </button>
      )}
    </div>
  );
}
