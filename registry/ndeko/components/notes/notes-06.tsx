'use client';

import { useState } from 'react';

import { useTimeouts } from '@/registry/ndeko/hooks/use-timeouts';
import { ClockIcon, HashIcon, InboxIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { wordsOf } from '@/registry/ndeko/lib/words';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Kbd, KbdGroup } from '@/registry/ndeko/ui/kbd';
import { MorphButton, type MorphState } from '@/registry/ndeko/ui/morph-button';

import { ENTER } from './_parts/library';

const SAVE_MS = 700;

const DONE_MS = 1100;

const LIMIT = 280;

const NEARLY_FULL = 240;

const COMPOSER =
  'bg-card hairline-ring ring-foreground/12 focus-within:ring-ring/25 flex flex-col rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.05)] transition-shadow duration-150 focus-within:ring-[3px]';

const FIELD =
  'field-sizing-content max-h-48 min-h-20 w-full resize-none bg-transparent px-4 pt-3.5 pb-2 text-base leading-6 outline-none placeholder:text-muted-foreground md:text-sm';

const LABELS: Record<MorphState, string> = {
  idle: 'Save note',
  busy: 'Saving',
  done: 'Saved',
};

const DAYS_BY_WORD = new Map([
  ['today', 'Today'],
  ['tonight', 'Tonight'],
  ['tomorrow', 'Tomorrow'],
  ['monday', 'Monday'],
  ['friday', 'Friday'],
  ['weekend', 'This weekend'],
]);

const PUNCTUATION_AROUND =
  /^[^\p{Alphabetic}\p{N}-]+|[^\p{Alphabetic}\p{N}-]+$/gu;

type Capture = {
  id: number;
  text: string;
};

const FIRST_CAPTURES: readonly Capture[] = [
  { id: 2, text: 'Call the framer about the poster on Friday #studio' },
  { id: 1, text: 'The bakery on Linden street closes at two #errands' },
];

function plainWordOf(word: string) {
  return word.replace(PUNCTUATION_AROUND, '').toLowerCase();
}

function tagsOf(text: string) {
  const marked = wordsOf(text).filter((word) => word.startsWith('#'));
  const tags = marked.map(plainWordOf).filter((tag) => tag !== '');
  return [...new Set(tags)];
}

function reminderOf(text: string) {
  const dayWord = wordsOf(text)
    .map(plainWordOf)
    .find((word) => DAYS_BY_WORD.has(word));
  return dayWord && DAYS_BY_WORD.get(dayWord);
}

function textWithoutTags(text: string) {
  const kept = wordsOf(text).filter((word) => !word.startsWith('#'));
  return kept.join(' ');
}

function countClassOf(count: number) {
  if (count > LIMIT) {
    return 'text-destructive-ink text-xs tabular-nums';
  }
  if (count >= NEARLY_FULL) {
    return 'text-warning-foreground text-xs tabular-nums';
  }
  return 'sr-only';
}

function Found({ text }: { text: string }) {
  const reminder = reminderOf(text);
  return (
    <>
      {reminder && (
        <Badge key={reminder} className={ENTER}>
          <ClockIcon />
          {reminder}
        </Badge>
      )}
      {tagsOf(text).map((tag) => (
        <Badge key={tag} variant='secondary' className={ENTER}>
          <HashIcon />
          {tag}
        </Badge>
      ))}
    </>
  );
}

export default function Notes06() {
  const [text, setText] = useState('');
  const [state, setState] = useState<MorphState>('idle');
  const [captures, setCaptures] = useState(FIRST_CAPTURES);
  const { schedule, clearAll } = useTimeouts();
  const count = [...text].length;
  const isBlank = text.trim() === '';
  const isTooLong = count > LIMIT;
  const cannotSave = isBlank || isTooLong;
  const isBusy = state === 'busy';

  function finish() {
    setCaptures([{ id: captures.length + 1, text }, ...captures]);
    setText('');
    setState('done');
    schedule(() => setState('idle'), DONE_MS);
  }

  function save() {
    if (isBusy || cannotSave) {
      return;
    }
    clearAll();
    setState('busy');
    schedule(finish, SAVE_MS);
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    save();
  }

  function pressKey(event: React.KeyboardEvent) {
    const hasCommand = event.ctrlKey || event.metaKey;
    if (hasCommand && event.key === 'Enter') {
      event.preventDefault();
      save();
    }
  }

  return (
    <section
      aria-label='Quick capture'
      className='flex w-full max-w-md flex-col gap-5'
    >
      <form className={COMPOSER} onSubmit={submit}>
        <textarea
          className={FIELD}
          aria-label='Quick note'
          aria-invalid={isTooLong}
          placeholder='What is on your mind? Add #tags, or a day to be reminded'
          readOnly={isBusy}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={pressKey}
        />
        <div
          className='flex min-h-7 flex-wrap items-center gap-1.5 px-4'
          aria-live='polite'
        >
          <Found text={text} />
        </div>
        <div className='flex items-center gap-3 p-2 pl-4'>
          <span className={countClassOf(count)}>
            {count} of {LIMIT}
          </span>
          <KbdGroup className='ml-auto max-sm:hidden'>
            <Kbd>Ctrl</Kbd>
            <Kbd>Enter</Kbd>
          </KbdGroup>
          <MorphButton
            type='submit'
            className='max-sm:ml-auto'
            size='sm'
            state={state}
            labels={LABELS}
            disabled={cannotSave}
          />
        </div>
      </form>
      <div className='flex flex-col gap-2'>
        <h3 className='text-muted-foreground flex items-center gap-1.5 px-1 text-xs'>
          <InboxIcon className='size-3.5' />
          Inbox
        </h3>
        <ul className='flex flex-col gap-1'>
          {captures.map((capture) => (
            <li
              key={capture.id}
              className={cn(
                'bg-foreground/[0.03] flex flex-col gap-1.5 rounded-lg px-3 py-2.5',
                ENTER
              )}
            >
              <p className='text-[13px] break-words'>
                {textWithoutTags(capture.text)}
              </p>
              <div className='flex flex-wrap gap-1.5'>
                <Found text={capture.text} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
