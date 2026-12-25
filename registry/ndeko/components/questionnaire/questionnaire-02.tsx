'use client';

import { useId, useState } from 'react';

import { CheckIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { AnimatedSize } from '@/registry/ndeko/ui/animated-size';
import { Button } from '@/registry/ndeko/ui/button';
import { focusOn } from '@/registry/ndeko/ui/page-moves';
import { Textarea } from '@/registry/ndeko/ui/textarea';

import { CARD } from './_parts/looks';

const MARKS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

const LAST_MARK = 10;

const FIRST_HIGH_MARK = 7;

const REASONS_LOW = ['Late van', 'Wrong loaf', 'Price', 'Hard to reach you'];

const REASONS_HIGH = ['The crust', 'On time', 'Kind people', 'Fair price'];

const MARK =
  'hairline-ring ring-border focus-visible:ring-ring/50 aria-checked:bg-primary aria-checked:text-primary-foreground hover:bg-foreground/5 flex h-11 min-w-0 cursor-pointer items-center justify-center rounded-md text-sm font-medium tabular-nums outline-none transition-[background-color,color,scale] duration-150 focus-visible:ring-[3px] active:scale-95 motion-reduce:transition-colors';

const REASON =
  'hairline-ring ring-border focus-visible:ring-ring/50 aria-pressed:bg-primary/12 aria-pressed:text-primary-ink hover:bg-foreground/5 flex h-8 cursor-pointer items-center rounded-full px-3 text-xs outline-none transition-colors duration-150 focus-visible:ring-[3px]';

function isHigh(mark: number | null) {
  return mark !== null && mark >= FIRST_HIGH_MARK;
}

function reasonsFor(mark: number | null) {
  if (isHigh(mark)) {
    return REASONS_HIGH;
  }
  return REASONS_LOW;
}

function questionFor(mark: number | null) {
  if (isHigh(mark)) {
    return 'What did we do well?';
  }
  return 'What went wrong?';
}

function markAfterKey(mark: number | null, key: string) {
  switch (key) {
    case 'ArrowRight':
    case 'ArrowUp':
      return Math.min((mark ?? -1) + 1, LAST_MARK);
    case 'ArrowLeft':
    case 'ArrowDown':
      return Math.max((mark ?? LAST_MARK + 1) - 1, 0);
    case 'Home':
      return 0;
    case 'End':
      return LAST_MARK;
    default:
      return null;
  }
}

function tabStopOf(isStop: boolean) {
  if (isStop) {
    return 0;
  }
  return -1;
}

function summaryOf(mark: number | null, reasons: string[]) {
  if (reasons.length === 0) {
    return `You gave ${mark} out of 10.`;
  }
  return `You gave ${mark} out of 10 for: ${reasons.join(', ')}.`;
}

export default function Questionnaire02() {
  const baseId = useId();
  const [mark, setMark] = useState<number | null>(null);
  const [reasons, setReasons] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [isSent, setIsSent] = useState(false);

  function chooseMark(next: number) {
    setMark(next);
    if (isHigh(mark) !== isHigh(next)) {
      setReasons([]);
    }
  }

  function pressKey(event: React.KeyboardEvent) {
    const next = markAfterKey(mark, event.key);
    if (next === null) {
      return;
    }
    event.preventDefault();
    chooseMark(next);
    focusOn(`${baseId}-${next}`);
  }

  function toggle(reason: string) {
    if (reasons.includes(reason)) {
      setReasons(reasons.filter((kept) => kept !== reason));
      return;
    }
    setReasons([...reasons, reason]);
  }

  return (
    <section
      aria-label='Your last delivery'
      className={cn(CARD, 'max-w-xl p-5')}
    >
      <AnimatedSize>
        {isSent && (
          <div
            role='status'
            className='flex flex-col items-center gap-3 py-8 text-center transition-opacity duration-300 starting:opacity-0'
          >
            <span className='bg-success/10 text-success-foreground flex size-11 items-center justify-center rounded-full'>
              <CheckIcon className='size-5' />
            </span>
            <p className='text-[13px]'>{summaryOf(mark, reasons)}</p>
            <Button variant='ghost' size='sm' onClick={() => setIsSent(false)}>
              Change my answer
            </Button>
          </div>
        )}
        {!isSent && (
          <div className='flex flex-col gap-5'>
            <div className='flex flex-col gap-3'>
              <h3 className='text-base font-semibold text-balance'>
                Would you tell a neighbour about our delivery?
              </h3>
              <div
                role='radiogroup'
                aria-label='From 0, never, to 10, certainly'
                className='grid grid-cols-6 gap-1 sm:grid-cols-11'
                onKeyDown={pressKey}
              >
                {MARKS.map((value) => (
                  <button
                    key={value}
                    type='button'
                    role='radio'
                    id={`${baseId}-${value}`}
                    tabIndex={tabStopOf(value === (mark ?? 0))}
                    aria-checked={value === mark}
                    className={MARK}
                    onClick={() => chooseMark(value)}
                  >
                    {value}
                  </button>
                ))}
              </div>
              <div
                aria-hidden='true'
                className='text-muted-foreground flex justify-between text-xs'
              >
                <span>Never</span>
                <span>Certainly</span>
              </div>
            </div>
            {mark !== null && (
              <div className='flex flex-col gap-3 transition-opacity duration-200 starting:opacity-0'>
                <p className='text-[13px] font-medium' aria-live='polite'>
                  {questionFor(mark)}
                </p>
                <div
                  role='group'
                  aria-label='Reasons'
                  className='flex flex-wrap gap-1.5'
                >
                  {reasonsFor(mark).map((reason) => (
                    <button
                      key={reason}
                      type='button'
                      aria-pressed={reasons.includes(reason)}
                      className={REASON}
                      onClick={() => toggle(reason)}
                    >
                      {reason}
                    </button>
                  ))}
                </div>
                <Textarea
                  aria-label='Anything to add'
                  placeholder='Anything to add'
                  className='min-h-16'
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                />
                <Button className='w-fit' onClick={() => setIsSent(true)}>
                  Send my answer
                </Button>
              </div>
            )}
          </div>
        )}
      </AnimatedSize>
    </section>
  );
}
