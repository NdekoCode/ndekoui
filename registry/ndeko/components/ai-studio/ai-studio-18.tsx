'use client';

import { useState } from 'react';

import { EraserIcon, PauseIcon, PlayIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { Input } from '@/registry/ndeko/ui/input';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';

import { ENTER, HINT, PanelCard, WELL, useSteps } from './_parts/panel';

const LINE_MS = 1_100;

const KEPT_LINES = 60;

const FIRST_SECOND = 32_400;

const START_COUNT = 8;

const ROW =
  'grid grid-cols-[4rem_minmax(0,1fr)] gap-x-3 px-3 py-1 font-mono text-xs leading-relaxed sm:grid-cols-[4rem_4.5rem_minmax(0,1fr)_4rem]';

type Level = 'info' | 'warning' | 'error';

type Entry = {
  level: Level;
  text: string;
  milliseconds: number;
};

const ENTRIES: Entry[] = [
  { level: 'info', text: 'reply sent, 212 tokens', milliseconds: 640 },
  { level: 'info', text: 'tool find_order finished', milliseconds: 118 },
  {
    level: 'warning',
    text: 'first word took longer than 2 s',
    milliseconds: 2_310,
  },
  { level: 'info', text: 'reply sent, 88 tokens', milliseconds: 402 },
  {
    level: 'error',
    text: 'tool send_email failed: address refused',
    milliseconds: 96,
  },
  { level: 'info', text: 'retry 1 of 3 for send_email', milliseconds: 12 },
  { level: 'info', text: 'tool send_email finished', milliseconds: 187 },
  { level: 'warning', text: 'context is 91% full', milliseconds: 0 },
  { level: 'info', text: 'reply sent, 340 tokens', milliseconds: 910 },
];

type LevelFilter = Level | 'all';

const LEVELS: Segment<LevelFilter>[] = [
  { value: 'all', label: 'All' },
  { value: 'info', label: 'Info' },
  { value: 'warning', label: 'Warnings' },
  { value: 'error', label: 'Errors' },
];

const LEVEL_CLASSES: Record<Level, string> = {
  info: 'text-muted-foreground',
  warning: 'text-warning-foreground font-medium',
  error: 'text-destructive-ink font-medium',
};

const ROW_TINTS: Record<Level, string> = {
  info: '',
  warning: 'bg-warning/10',
  error: 'bg-destructive/10',
};

function entryAt(number: number) {
  return ENTRIES[number % ENTRIES.length];
}

function twoDigitsOf(value: number) {
  const whole = Math.floor(value);
  return String(whole).padStart(2, '0');
}

function timeOf(number: number) {
  const total = FIRST_SECOND + number * 3;
  const hours = twoDigitsOf(total / 3_600);
  const minutes = twoDigitsOf((total % 3_600) / 60);
  const seconds = twoDigitsOf(total % 60);
  return `${hours}:${minutes}:${seconds}`;
}

function isListed(entry: Entry, level: LevelFilter, search: string) {
  const isLevel = level === 'all' || level === entry.level;
  const wanted = search.trim().toLowerCase();
  const hasText = entry.text.toLowerCase().includes(wanted);
  return isLevel && hasText;
}

function newestFirst(first: number, until: number) {
  const start = Math.max(first, until - KEPT_LINES);
  return Array.from({ length: until - start }, (_, index) => until - 1 - index);
}

function statusOf(shown: number, isLive: boolean, waiting: number) {
  const lines = countOf(shown, 'line');
  if (isLive) {
    return `${lines}, newest first`;
  }
  if (waiting === 0) {
    return `${lines}, paused`;
  }
  const held = countOf(waiting, 'new line');
  return `${lines}, paused with ${held} waiting`;
}

function emptyLineOf(isCleared: boolean) {
  if (isCleared) {
    return 'The list is clear. New lines appear here.';
  }
  return 'No line matches these filters.';
}

export default function AiStudio18() {
  const [written, setWritten] = useState(START_COUNT);
  const [pausedAt, setPausedAt] = useState<number | null>(null);
  const [first, setFirst] = useState(0);
  const [level, setLevel] = useState<LevelFilter>('all');
  const [search, setSearch] = useState('');
  const isLive = pausedAt === null;
  const until = pausedAt ?? written;
  const numbers = newestFirst(first, until);
  const rows = numbers.filter((number) =>
    isListed(entryAt(number), level, search)
  );

  useSteps(true, LINE_MS, () => setWritten(written + 1));

  function toggle() {
    if (isLive) {
      setPausedAt(written);
      return;
    }
    setPausedAt(null);
  }

  return (
    <PanelCard
      className='max-w-2xl'
      title='Live log'
      hint='What the assistant does, line by line.'
      note='Simulated log.'
      action={
        <div className='flex gap-1.5'>
          <Button size='sm' variant='ghost' onClick={() => setFirst(until)}>
            <EraserIcon />
            Clear
          </Button>
          <Button size='sm' variant='outline' onClick={toggle}>
            {isLive && <PauseIcon />}
            {isLive && 'Pause'}
            {!isLive && <PlayIcon />}
            {!isLive && 'Follow'}
          </Button>
        </div>
      }
    >
      <div className='flex flex-wrap items-center gap-2'>
        <Segments
          value={level}
          segments={LEVELS}
          label='Level'
          onValueChange={setLevel}
        />
        <Input
          value={search}
          className='min-w-0 flex-[1_1_10rem]'
          aria-label='Search the log'
          placeholder='Search the log'
          onValueChange={setSearch}
        />
      </div>
      <div
        className={cn(WELL, 'h-72 overflow-y-auto py-2')}
        tabIndex={0}
        role='log'
        aria-live='off'
        aria-label='Log lines'
      >
        {rows.map((number) => {
          const entry = entryAt(number);
          return (
            <div
              key={number}
              className={cn(ROW, ENTER, ROW_TINTS[entry.level])}
            >
              <span className='text-muted-foreground tabular-nums'>
                {timeOf(number)}
              </span>
              <span className={LEVEL_CLASSES[entry.level]}>{entry.level}</span>
              <span className='min-w-0 break-words max-sm:col-start-2'>
                {entry.text}
              </span>
              <span className='text-muted-foreground text-right tabular-nums max-sm:hidden'>
                {entry.milliseconds > 0 && `${entry.milliseconds} ms`}
              </span>
            </div>
          );
        })}
        {rows.length === 0 && (
          <p className='text-muted-foreground px-4 py-20 text-center text-[13px]'>
            {emptyLineOf(first === until)}
          </p>
        )}
      </div>
      <p className={HINT}>{statusOf(rows.length, isLive, written - until)}</p>
    </PanelCard>
  );
}
