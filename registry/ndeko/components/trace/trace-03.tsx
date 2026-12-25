'use client';

import { useEffect, useEffectEvent, useId, useState } from 'react';

import { PauseIcon, PlayIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { Input } from '@/registry/ndeko/ui/input';
import { revealIn } from '@/registry/ndeko/ui/page-moves';

import { BAR, CARD } from './_parts/looks';

type Level = 'info' | 'warning' | 'error';

type Template = {
  level: Level;
  source: string;
  text: string;
  detail: string;
};

type Journal = {
  cleared: number;
  count: number;
  hidden: Level[];
  query: string;
  isLive: boolean;
  open: number | null;
};

const TEMPLATES: Template[] = [
  {
    level: 'info',
    source: 'shop',
    text: 'Order received',
    detail: 'customer: Harbor Row Hotel, lines: 3',
  },
  {
    level: 'info',
    source: 'stock',
    text: 'Shelf updated',
    detail: 'loaf: rye, left: 14',
  },
  {
    level: 'warning',
    source: 'oven',
    text: 'Oven two is slow to heat',
    detail: 'wanted: 240, now: 212, minutes: 18',
  },
  {
    level: 'info',
    source: 'van',
    text: 'Stop reached',
    detail: 'stop: Mill Bridge, early by: 4 minutes',
  },
  {
    level: 'error',
    source: 'payment',
    text: 'The bank did not answer',
    detail: 'attempt: 1 of 2, waited: 300 ms, next try in: 1 s',
  },
  {
    level: 'info',
    source: 'payment',
    text: 'Payment accepted',
    detail: 'attempt: 2 of 2, amount: $243.20',
  },
  {
    level: 'info',
    source: 'mail',
    text: 'Receipt sent',
    detail: 'to: one address, size: 14 kB',
  },
  {
    level: 'warning',
    source: 'stock',
    text: 'Barley rolls are running low',
    detail: 'left: 6, sold per hour: 11',
  },
];

const LEVELS: Level[] = ['info', 'warning', 'error'];

const LEVEL_NAME = {
  info: 'Info',
  warning: 'Warning',
  error: 'Error',
};

const LEVEL_DOT = {
  info: 'bg-info size-2 rounded-full',
  warning: 'bg-warning size-2 rounded-full',
  error: 'bg-destructive size-2 rounded-full',
};

const LEVEL_ROW = {
  info: undefined,
  warning: 'bg-warning/[0.06]',
  error: 'bg-destructive/[0.07]',
};

const FIRST_LINES = 14;

const KEPT_LINES = 200;

const NEXT_MS = 1400;

const REVEAL_GAP = 8;

const FIRST_SECOND = 7 * 3600 + 212;

const FIRST_JOURNAL: Journal = {
  cleared: 0,
  count: FIRST_LINES,
  hidden: [],
  query: '',
  isLive: true,
  open: null,
};

const LINE =
  'hover:bg-foreground/[0.03] focus-visible:inset-ring-ring/40 grid w-full cursor-pointer grid-cols-[4.25rem_0.5rem_4rem_1fr] items-center gap-2.5 px-4 py-1 text-left font-mono text-xs outline-none focus-visible:inset-ring-2';

const CHIP =
  'text-muted-foreground focus-visible:ring-ring/40 aria-pressed:bg-foreground/[0.07] aria-pressed:text-foreground hover:bg-foreground/5 flex h-7 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-xs outline-none transition-colors duration-150 focus-visible:ring-[3px]';

function templateOf(line: number) {
  return TEMPLATES[(line * 5) % TEMPLATES.length];
}

function twoDigitsOf(value: number) {
  return String(value).padStart(2, '0');
}

function clockOf(line: number) {
  const second = FIRST_SECOND + line * 3 + (line % 2);
  const hours = Math.floor(second / 3600) % 24;
  const minutes = Math.floor(second / 60) % 60;
  const seconds = second % 60;
  return [hours, minutes, seconds].map(twoDigitsOf).join(':');
}

function keptLinesOf({ cleared, count }: Journal) {
  const first = Math.max(cleared, count - KEPT_LINES);
  return Array.from({ length: count - first }, (_, index) => first + index);
}

function accepts({ hidden, query }: Journal, line: number) {
  const { level, source, text } = templateOf(line);
  if (hidden.includes(level)) {
    return false;
  }
  const wanted = query.trim().toLowerCase();
  const searched = `${source} ${text}`.toLowerCase();
  return searched.includes(wanted);
}

function countOfLevel(lines: number[], level: Level) {
  return lines.filter((line) => templateOf(line).level === level).length;
}

function withLevelToggled(journal: Journal, level: Level): Journal {
  const { hidden } = journal;
  if (hidden.includes(level)) {
    return { ...journal, hidden: hidden.filter((kept) => kept !== level) };
  }
  return { ...journal, hidden: [...hidden, level] };
}

function withLineToggled(journal: Journal, line: number): Journal {
  if (journal.open === line) {
    return { ...journal, open: null };
  }
  return { ...journal, open: line, isLive: false };
}

function emptyTextOf(keptLines: number[]) {
  if (keptLines.length === 0) {
    return 'Cleared. New lines appear here.';
  }
  return 'No line matches the filters.';
}

function textClassOf(isOpen: boolean) {
  if (isOpen) {
    return 'min-w-0 wrap-break-word';
  }
  return 'truncate';
}

function lineIdOf(base: string, line: number) {
  return `${base}-${line}`;
}

function LiveLabel({ isLive }: { isLive: boolean }) {
  if (isLive) {
    return (
      <>
        <PauseIcon />
        Pause
      </>
    );
  }
  return (
    <>
      <PlayIcon />
      Follow
    </>
  );
}

export default function Trace03() {
  const [journal, setJournal] = useState(FIRST_JOURNAL);
  const base = useId();
  const { count, isLive } = journal;
  const keptLines = keptLinesOf(journal);
  const lines = keptLines.filter((line) => accepts(journal, line));

  const revealLast = useEffectEvent(() => {
    const last = lines.at(-1);
    if (last !== undefined) {
      revealIn(base, lineIdOf(base, last), REVEAL_GAP);
    }
  });

  useEffect(() => {
    if (!isLive) {
      return;
    }
    const timer = setInterval(() => {
      setJournal((current) => ({ ...current, count: current.count + 1 }));
    }, NEXT_MS);
    return () => clearInterval(timer);
  }, [isLive]);

  useEffect(() => {
    if (count > FIRST_LINES) {
      revealLast();
    }
  }, [count]);

  const change = (next: Partial<Journal>) => {
    setJournal((current) => ({ ...current, ...next }));
  };

  return (
    <section aria-label='Log' className={cn(CARD, 'max-w-4xl')}>
      <header className={BAR}>
        <div
          role='group'
          aria-label='Levels'
          className='flex items-center gap-0.5'
        >
          {LEVELS.map((level) => (
            <button
              key={level}
              type='button'
              aria-pressed={!journal.hidden.includes(level)}
              className={CHIP}
              onClick={() =>
                setJournal((current) => withLevelToggled(current, level))
              }
            >
              <span aria-hidden='true' className={LEVEL_DOT[level]} />
              {LEVEL_NAME[level]}
              <span className='tabular-nums'>
                {countOfLevel(keptLines, level)}
              </span>
            </button>
          ))}
        </div>
        <div className='min-w-32 flex-1'>
          <Input
            size='sm'
            placeholder='Search the log'
            aria-label='Search the log'
            value={journal.query}
            onValueChange={(query) => change({ query })}
          />
        </div>
        <div className='flex items-center gap-1'>
          <Button
            variant='ghost'
            size='sm'
            onClick={() => change({ cleared: count, open: null })}
          >
            Clear
          </Button>
          <Button
            variant='outline'
            size='sm'
            onClick={() => change({ isLive: !isLive })}
          >
            <span
              key={String(isLive)}
              className='flex items-center gap-1.5 [&_svg]:size-3.5'
            >
              <LiveLabel isLive={isLive} />
            </span>
          </Button>
        </div>
      </header>
      <div
        id={base}
        role='region'
        aria-label='Lines'
        tabIndex={0}
        className='focus-visible:inset-ring-ring/40 h-80 overflow-y-auto overscroll-contain py-2 outline-none focus-visible:inset-ring-2'
      >
        {lines.map((line) => {
          const { level, source, text, detail } = templateOf(line);
          const isOpen = journal.open === line;
          return (
            <div
              key={line}
              id={lineIdOf(base, line)}
              className={LEVEL_ROW[level]}
            >
              <button
                type='button'
                aria-expanded={isOpen}
                className={LINE}
                onClick={() =>
                  setJournal((current) => withLineToggled(current, line))
                }
              >
                <span className='text-muted-foreground tabular-nums'>
                  {clockOf(line)}
                </span>
                <span
                  role='img'
                  aria-label={LEVEL_NAME[level]}
                  className={LEVEL_DOT[level]}
                />
                <span className='text-muted-foreground truncate'>{source}</span>
                <span className={textClassOf(isOpen)}>{text}</span>
              </button>
              {isOpen && (
                <p className='text-muted-foreground px-4 pt-0.5 pb-2 pl-[calc(1rem+4.25rem+1.75rem)] font-mono text-xs wrap-break-word transition-opacity duration-150 starting:opacity-0'>
                  {detail}
                </p>
              )}
            </div>
          );
        })}
        {lines.length === 0 && (
          <p
            role='status'
            className='text-muted-foreground flex h-full items-center justify-center text-[13px]'
          >
            {emptyTextOf(keptLines)}
          </p>
        )}
      </div>
    </section>
  );
}
