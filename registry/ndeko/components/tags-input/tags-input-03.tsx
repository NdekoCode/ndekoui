'use client';

import { useState } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import { Switch } from '@/registry/ndeko/ui/switch';
import { TagsInput } from '@/registry/ndeko/ui/tags-input';

const CARD =
  'bg-card hairline-ring ring-border grid w-full min-w-0 max-w-2xl gap-5 rounded-xl p-5 shadow-[0_1px_2px_rgb(0_0_0/0.04)] sm:grid-cols-2';

const NOTICE =
  'flex flex-col gap-0.5 rounded-lg p-2.5 text-[13px] transition-[color,background-color] duration-200';

const SHORTEST = 3;

type Notice = {
  from: string;
  text: string;
};

const NOTICES: Notice[] = [
  { from: 'Board', text: 'The water is cut on Friday from 9 to 11.' },
  { from: 'Flat 12', text: 'Selling a bike, almost new, ask for the price.' },
  { from: 'Flat 4', text: 'Did anybody find a grey cat near the garage?' },
  { from: 'Board', text: 'The garage door is repaired.' },
  { from: 'Flat 21', text: 'Party on Saturday, sorry for the noise.' },
];

function problemOf(word: string) {
  const isShort = [...word].length < SHORTEST;
  if (isShort) {
    return `Use at least ${SHORTEST} letters, or everything rings.`;
  }
  return null;
}

function alertOf(words: string[], notice: Notice, hasBoard: boolean) {
  const text = notice.text.toLowerCase();
  const matched = words.find((word) => text.includes(word.toLowerCase()));
  if (matched) {
    return `Rings for ${matched}`;
  }
  const isBoard = notice.from === 'Board';
  if (isBoard && hasBoard) {
    return 'Rings, from the board';
  }
  return '';
}

function toneOf(isRinging: boolean) {
  if (isRinging) {
    return 'bg-primary/10';
  }
  return 'text-muted-foreground';
}

export default function TagsInput03() {
  const [words, setWords] = useState(['garage', 'water']);
  const [hasBoard, setHasBoard] = useState(false);
  const notices = NOTICES.map((notice) => {
    const alert = alertOf(words, notice, hasBoard);
    return { ...notice, alert };
  });
  const ringingCount = notices.filter((notice) => notice.alert).length;

  return (
    <section aria-label='Building alerts' className={CARD}>
      <div className='flex min-w-0 flex-col gap-4'>
        <div>
          <h3 className='text-sm font-medium'>Ring only when it matters</h3>
          <p className='text-muted-foreground text-xs text-pretty'>
            Your phone rings when a notice contains one of these words.
          </p>
        </div>
        <TagsInput
          label='Words to watch'
          placeholder='Add a word'
          max={6}
          value={words}
          validate={problemOf}
          onValueChange={setWords}
        />
        <label className='flex items-center justify-between gap-3 text-[13px]'>
          Always ring for the board
          <Switch checked={hasBoard} onCheckedChange={setHasBoard} />
        </label>
        <p
          aria-live='polite'
          className='text-muted-foreground text-xs tabular-nums'
        >
          {`${ringingCount} of the last ${NOTICES.length} notices would have rung.`}
        </p>
      </div>
      <ul aria-label='Last notices' className='flex min-w-0 flex-col gap-1.5'>
        {notices.map(({ from, text, alert }) => (
          <li key={text} className={cn(NOTICE, toneOf(alert !== ''))}>
            <span className='text-muted-foreground flex justify-between gap-2 text-xs'>
              {from}
              <span className='text-primary-ink truncate'>{alert}</span>
            </span>
            <span className='text-pretty'>{text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
