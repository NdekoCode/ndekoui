'use client';

import { useState } from 'react';

import { PlusIcon } from '@/registry/ndeko/lib/icons';
import { countOf } from '@/registry/ndeko/lib/words';
import { AnimatedSize } from '@/registry/ndeko/ui/animated-size';

import { nameOf } from './_parts/emojis';
import { EmojiPicker, usePickerMemory } from './_parts/picker';

const QUICK = [
  { glyph: '👍', word: 'Like', count: 8 },
  { glyph: '👏', word: 'Bravo', count: 5 },
  { glyph: '💡', word: 'Clever', count: 3 },
  { glyph: '😂', word: 'Funny', count: 1 },
  { glyph: '😢', word: 'Sad', count: 0 },
];

const EARLIER_REACTIONS = QUICK.reduce((sum, quick) => sum + quick.count, 0);

const MOST_USED = QUICK.slice(0, 3).map((quick) => quick.glyph);

const CARD =
  'bg-card hairline-ring ring-border flex flex-col gap-3 rounded-xl p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const BAR = 'surface-raised w-fit max-w-full rounded-[22px]';

const CHOICE =
  'group/choice focus-visible:ring-ring/40 aria-pressed:bg-primary/12 relative flex size-9 cursor-pointer items-center justify-center rounded-full text-[22px] leading-none outline-none focus-visible:ring-[3px]';

const GLYPH =
  'transition-transform duration-200 ease-(--ease-out-strong) group-hover/choice:-translate-y-1 group-hover/choice:scale-125 group-focus-visible/choice:-translate-y-1 group-focus-visible/choice:scale-125 group-active/choice:scale-100 motion-reduce:transform-none motion-reduce:transition-none';

const WORD =
  'bg-foreground text-background pointer-events-none absolute -top-7 rounded-md px-1.5 py-0.5 text-[11px] leading-4 font-medium opacity-0 transition-opacity duration-150 group-hover/choice:opacity-100 group-focus-visible/choice:opacity-100';

const MORE =
  'text-muted-foreground hover:bg-foreground/5 hover:text-foreground focus-visible:ring-ring/40 flex size-9 cursor-pointer items-center justify-center rounded-full outline-none transition-[background-color,color,rotate] duration-200 focus-visible:ring-[3px] aria-expanded:rotate-45 motion-reduce:transition-colors [&_svg]:size-4';

function summaryOf(chosen: string | null) {
  if (chosen === null) {
    return countOf(EARLIER_REACTIONS, 'reaction');
  }
  const total = countOf(EARLIER_REACTIONS + 1, 'reaction');
  return `${total}, yours is ${nameOf(chosen)}`;
}

function shownGlyphs(chosen: string | null) {
  if (chosen === null) {
    return MOST_USED;
  }
  const others = MOST_USED.filter((glyph) => glyph !== chosen);
  return [chosen, ...others.slice(0, 2)];
}

export default function EmojiPicker02() {
  const memory = usePickerMemory();
  const [chosen, setChosen] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  function choose(glyph: string) {
    setIsOpen(false);
    if (glyph === chosen) {
      setChosen(null);
      return;
    }
    setChosen(glyph);
  }

  return (
    <section
      aria-label='Post with reactions'
      className='flex w-full max-w-md flex-col gap-2'
    >
      <div className={CARD}>
        <h3 className='text-sm font-medium'>
          The night shift now ends at five
        </h3>
        <p className='text-muted-foreground text-[13px] text-pretty'>
          Proofing moved to the cold room, so the first loaves go in an hour
          later. Thank you to everyone who tried it last week.
        </p>
        <div className='flex items-center gap-2'>
          <span
            aria-hidden='true'
            className='flex items-center gap-0.5 text-base leading-none'
          >
            {shownGlyphs(chosen).map((glyph) => (
              <span
                key={glyph}
                className='transition-[opacity,scale] duration-200 starting:scale-60 starting:opacity-0'
              >
                {glyph}
              </span>
            ))}
          </span>
          <p
            role='status'
            className='text-muted-foreground text-xs tabular-nums'
          >
            {summaryOf(chosen)}
          </p>
        </div>
      </div>
      <div className={BAR}>
        <AnimatedSize>
          <div
            role='group'
            aria-label='React'
            className='flex w-fit items-center gap-0.5 p-1'
          >
            {QUICK.map((quick) => (
              <button
                key={quick.glyph}
                type='button'
                aria-label={quick.word}
                aria-pressed={chosen === quick.glyph}
                className={CHOICE}
                onClick={() => choose(quick.glyph)}
              >
                <span className={GLYPH}>{quick.glyph}</span>
                <span aria-hidden='true' className={WORD}>
                  {quick.word}
                </span>
              </button>
            ))}
            <button
              type='button'
              aria-label='Every emoji'
              aria-expanded={isOpen}
              className={MORE}
              onClick={() => setIsOpen(!isOpen)}
            >
              <PlusIcon />
            </button>
          </div>
          {isOpen && (
            <div className='hairline-t border-border transition-opacity duration-200 starting:opacity-0'>
              <EmojiPicker memory={memory} onPick={choose} />
            </div>
          )}
        </AnimatedSize>
      </div>
    </section>
  );
}
