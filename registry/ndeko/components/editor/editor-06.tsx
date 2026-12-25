'use client';

import { useState } from 'react';

import {
  CheckIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  UndoIcon,
  XIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';

import { steppedIndex } from './_parts/steps';
import { CARD, ENTER } from './_parts/surface';

const REMOVED = 'text-destructive-ink decoration-destructive/60 line-through';

const ADDED =
  'text-success-foreground decoration-success/60 underline underline-offset-4';

const SUGGESTION =
  'focus-visible:ring-ring/30 cursor-pointer rounded-[3px] px-0.5 outline-none transition-colors duration-150 hover:bg-foreground/[0.05] focus-visible:ring-[3px] data-active:bg-primary/10';

type Suggestion = {
  author: string;
  reason: string;
  removed: string;
  added: string;
};

type Verdict = 'accepted' | 'refused';

type Verdicts = readonly (Verdict | null)[];

const SUGGESTIONS: readonly Suggestion[] = [
  {
    author: 'Ilan Brandt',
    reason: 'Say what people get first',
    removed: 'It is now possible to export',
    added: 'You can export',
  },
  {
    author: 'Noor Haddad',
    reason: 'The button has a new name',
    removed: 'Generate',
    added: 'Prepare',
  },
  {
    author: 'Ilan Brandt',
    reason: 'Nobody needs this sentence',
    removed: 'This was a long awaited feature. ',
    added: '',
  },
  {
    author: 'Noor Haddad',
    reason: 'Tell them how long it takes',
    removed: '',
    added: ', usually within a minute',
  },
];

// NOTE: a number is the place of a suggestion in the text.
const PIECES: readonly (string | number)[] = [
  0,
  ' every table of your workspace as one archive. Open the settings, choose the tables, then press ',
  1,
  ' the archive. ',
  2,
  'We send the link by email',
  3,
  '. It stays valid for seven days.',
];

const NO_VERDICTS: Verdicts = SUGGESTIONS.map(() => null);

function nextOpenFrom(verdicts: Verdicts, from: number, isForward: boolean) {
  let index = from;
  for (let tried = 0; tried < verdicts.length; tried += 1) {
    index = steppedIndex(index, verdicts.length, isForward);
    if (verdicts[index] === null) {
      return index;
    }
  }
  return from;
}

function countIn(verdicts: Verdicts, wanted: Verdict | null) {
  return verdicts.filter((verdict) => verdict === wanted).length;
}

function statusOf(verdicts: Verdicts) {
  const open = countIn(verdicts, null);
  if (open > 0) {
    return countOf(open, 'open suggestion');
  }
  const accepted = countIn(verdicts, 'accepted');
  const refused = countIn(verdicts, 'refused');
  return `${accepted} accepted, ${refused} refused`;
}

function changeTextOf(suggestion: Suggestion) {
  if (suggestion.removed === '') {
    return 'Addition';
  }
  if (suggestion.added === '') {
    return 'Removal';
  }
  return 'Replacement';
}

type SuggestedTextProps = {
  suggestion: Suggestion;
  verdict: Verdict | null;
  isActive: boolean;
  onPick: () => void;
};

function SuggestedText({
  suggestion,
  verdict,
  isActive,
  onPick,
}: SuggestedTextProps) {
  if (verdict === 'accepted') {
    return suggestion.added;
  }
  if (verdict === 'refused') {
    return suggestion.removed;
  }

  return (
    <span
      role='button'
      tabIndex={0}
      className={SUGGESTION}
      data-active={isActive || undefined}
      aria-label={`${changeTextOf(suggestion)} by ${suggestion.author}`}
      onClick={onPick}
      onKeyDown={(event) => {
        if (event.key === 'Enter') {
          onPick();
        }
      }}
    >
      <del className={REMOVED}>{suggestion.removed}</del>
      <ins className={ADDED}>{suggestion.added}</ins>
    </span>
  );
}

export default function Editor06() {
  const [verdicts, setVerdicts] = useState(NO_VERDICTS);
  const [history, setHistory] = useState<readonly Verdicts[]>([]);
  const [active, setActive] = useState(0);
  const isOpen = verdicts.includes(null);
  const shown = SUGGESTIONS[active];

  function change(next: Verdicts) {
    setHistory([...history, verdicts]);
    setVerdicts(next);
    setActive(nextOpenFrom(next, active, true));
  }

  function settle(verdict: Verdict) {
    change(verdicts.with(active, verdict));
  }

  function settleAll(verdict: Verdict) {
    change(verdicts.map((current) => current ?? verdict));
  }

  function step(isForward: boolean) {
    setActive(nextOpenFrom(verdicts, active, isForward));
  }

  function undo() {
    const before = history.at(-1);
    if (!before) {
      return;
    }
    setHistory(history.slice(0, -1));
    setVerdicts(before);
    if (before[active] !== null) {
      setActive(nextOpenFrom(before, active, true));
    }
  }

  return (
    <section
      aria-label='Suggested changes'
      className={cn(CARD, 'w-full max-w-xl p-1.5')}
    >
      <div className='flex flex-col gap-3 p-4'>
        <h3 className='text-lg font-semibold'>Exporting your workspace</h3>
        <p className='text-sm leading-7'>
          {PIECES.map((piece) => {
            if (typeof piece === 'string') {
              return piece;
            }
            return (
              <SuggestedText
                key={piece}
                suggestion={SUGGESTIONS[piece]}
                verdict={verdicts[piece]}
                isActive={piece === active}
                onPick={() => setActive(piece)}
              />
            );
          })}
        </p>
      </div>
      <div className='bg-foreground/[0.03] flex flex-col gap-3 rounded-lg p-3'>
        {isOpen && (
          <>
            <div key={active} className={cn(ENTER, 'flex items-start gap-2.5')}>
              <Avatar seed={shown.author} className='size-7' />
              <div className='flex min-w-0 flex-1 flex-col'>
                <p className='truncate text-[13px] font-medium'>
                  {shown.author}
                </p>
                <p className='text-muted-foreground text-xs'>
                  {changeTextOf(shown)}: {shown.reason}
                </p>
              </div>
              <div className='flex shrink-0'>
                <Button
                  variant='ghost'
                  size='icon-sm'
                  aria-label='Previous suggestion'
                  onClick={() => step(false)}
                >
                  <ChevronUpIcon />
                </Button>
                <Button
                  variant='ghost'
                  size='icon-sm'
                  aria-label='Next suggestion'
                  onClick={() => step(true)}
                >
                  <ChevronDownIcon />
                </Button>
              </div>
            </div>
            <div className='flex flex-wrap gap-2'>
              <Button size='sm' onClick={() => settle('accepted')}>
                <CheckIcon />
                Accept
              </Button>
              <Button
                variant='outline'
                size='sm'
                onClick={() => settle('refused')}
              >
                <XIcon />
                Refuse
              </Button>
              <Button
                variant='ghost'
                size='sm'
                className='text-muted-foreground sm:ml-auto'
                onClick={() => settleAll('accepted')}
              >
                Accept all
              </Button>
              <Button
                variant='ghost'
                size='sm'
                className='text-muted-foreground'
                onClick={() => settleAll('refused')}
              >
                Refuse all
              </Button>
            </div>
          </>
        )}
        {!isOpen && (
          <p className={cn(ENTER, 'text-[13px]')}>
            Every suggestion has an answer. The text above is ready.
          </p>
        )}
        <div className='flex min-h-7 items-center justify-between'>
          <p
            role='status'
            className='text-muted-foreground text-xs tabular-nums'
          >
            {statusOf(verdicts)}
          </p>
          <Button
            variant='ghost'
            size='sm'
            disabled={history.length === 0}
            onClick={undo}
          >
            <UndoIcon />
            Undo
          </Button>
        </div>
      </div>
    </section>
  );
}
