'use client';

import { useState } from 'react';

import { LockIcon, MegaphoneIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/registry/ndeko/ui/select';
import { Switch } from '@/registry/ndeko/ui/switch';
import { Textarea } from '@/registry/ndeko/ui/textarea';

import { CARD } from './_parts/looks';

const STAGES = [
  'Looking into it',
  'Cause found',
  'Watching',
  'Solved',
] as const;

type Stage = (typeof STAGES)[number];

type Audience = 'all' | 'public';

type Entry = {
  id: number;
  minute: number;
  author: string;
  text: string;
  stage?: Stage;
  isPublic: boolean;
};

const STAGE_VARIANT = {
  'Looking into it': 'destructive',
  'Cause found': 'warning',
  Watching: 'info',
  Solved: 'success',
} as const;

const FIRST_ENTRIES: Entry[] = [
  {
    id: 0,
    minute: 0,
    author: 'Milo Brandt',
    text: 'New orders are refused with an empty page.',
    stage: 'Looking into it',
    isPublic: true,
  },
  {
    id: 1,
    minute: 6,
    author: 'Suri Okafor',
    text: 'The payment service answers, but after 40 seconds.',
    isPublic: false,
  },
  {
    id: 2,
    minute: 15,
    author: 'Milo Brandt',
    text: 'Turned the card form off. Orders go through with payment at the door.',
    isPublic: false,
  },
  {
    id: 3,
    minute: 31,
    author: 'Suri Okafor',
    text: 'The bank changed its address last night. Our list was a day old.',
    stage: 'Cause found',
    isPublic: true,
  },
  {
    id: 4,
    minute: 52,
    author: 'Ines Varga',
    text: 'The new address is in place and the card form is back.',
    stage: 'Watching',
    isPublic: true,
  },
];

const AUDIENCES: Segment<Audience>[] = [
  { value: 'all', label: 'Everything' },
  { value: 'public', label: 'Public updates' },
];

const FIRST_MINUTE = 7 * 60 + 12;

const STEP_MINUTES = 9;

const LINE =
  'bg-border absolute top-7 bottom-0 left-[11px] w-px group-last/entry:hidden';

const DOT =
  'bg-card hairline-ring ring-border text-muted-foreground relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full [&_svg]:size-3';

function stageNowOf(entries: Entry[]): Stage {
  const moved = entries.findLast((entry) => entry.stage !== undefined);
  return moved?.stage ?? 'Looking into it';
}

function lastMinuteOf(entries: Entry[]) {
  return entries.at(-1)?.minute ?? 0;
}

function durationTextOf(entries: Entry[]) {
  const minutes = lastMinuteOf(entries);
  if (stageNowOf(entries) === 'Solved') {
    return `Lasted ${minutes} minutes`;
  }
  return `Open for ${minutes} minutes`;
}

function movedStageOf(entries: Entry[], stage: Stage) {
  if (stage === stageNowOf(entries)) {
    return undefined;
  }
  return stage;
}

function shownEntriesOf(entries: Entry[], audience: Audience) {
  if (audience === 'all') {
    return entries;
  }
  return entries.filter((entry) => entry.isPublic);
}

function twoDigitsOf(value: number) {
  return String(value).padStart(2, '0');
}

function clockOf(minute: number) {
  const total = FIRST_MINUTE + minute;
  const hours = Math.floor(total / 60) % 24;
  const minutes = total % 60;
  return `${twoDigitsOf(hours)}:${twoDigitsOf(minutes)}`;
}

function audienceTextOf(isPublic: boolean) {
  if (isPublic) {
    return 'Public update';
  }
  return 'Team note';
}

function EntryView({ entry }: { entry: Entry }) {
  const { minute, author, text, stage, isPublic } = entry;
  return (
    <li className='group/entry relative flex gap-3 pb-6 transition-[opacity,translate] duration-300 ease-(--ease-out-strong) last:pb-0 motion-reduce:transition-opacity starting:-translate-y-2 starting:opacity-0'>
      <span aria-hidden='true' className={LINE} />
      <span className={DOT}>
        {isPublic && <MegaphoneIcon />}
        {!isPublic && <LockIcon />}
      </span>
      <div className='flex min-w-0 flex-1 flex-col gap-1'>
        <div className='flex min-h-6 flex-wrap items-center gap-2'>
          <span className='text-[13px] font-medium'>{author}</span>
          <span className='text-muted-foreground text-xs tabular-nums'>
            {clockOf(minute)}
          </span>
          {stage && <Badge variant={STAGE_VARIANT[stage]}>{stage}</Badge>}
          <span className='sr-only'>{audienceTextOf(isPublic)}</span>
        </div>
        <p className='text-muted-foreground text-[13px] text-pretty wrap-break-word'>
          {text}
        </p>
      </div>
    </li>
  );
}

export default function Trace05() {
  const [entries, setEntries] = useState(FIRST_ENTRIES);
  const [audience, setAudience] = useState<Audience>('all');
  const [draft, setDraft] = useState('');
  const [stage, setStage] = useState<Stage>('Watching');
  const [isPublic, setIsPublic] = useState(true);
  const stageNow = stageNowOf(entries);
  const text = draft.trim();
  const canPost = text !== '';

  const post = (event: React.FormEvent) => {
    event.preventDefault();
    if (!canPost) {
      return;
    }
    const entry: Entry = {
      id: entries.length,
      minute: lastMinuteOf(entries) + STEP_MINUTES,
      author: 'Ines Varga',
      text,
      stage: movedStageOf(entries, stage),
      isPublic,
    };
    setEntries([...entries, entry]);
    setDraft('');
  };

  const chooseStage = (next: Stage | null) => {
    if (next) {
      setStage(next);
    }
  };

  return (
    <section aria-label='Incident' className={cn(CARD, 'max-w-xl')}>
      <header className='hairline-b border-border flex flex-col gap-2 p-4'>
        <div className='flex items-center justify-between gap-2'>
          <Badge key={stageNow} variant={STAGE_VARIANT[stageNow]}>
            {stageNow}
          </Badge>
          <p
            role='status'
            className='text-muted-foreground text-xs tabular-nums'
          >
            {durationTextOf(entries)}
          </p>
        </div>
        <h3 className='text-base font-semibold text-balance'>
          Orders refused on the online shop
        </h3>
        <Segments
          label='Entries'
          className='w-fit'
          value={audience}
          segments={AUDIENCES}
          onValueChange={setAudience}
        />
      </header>
      <ol aria-label='Entries' className='flex flex-col p-4'>
        {shownEntriesOf(entries, audience).map((entry) => (
          <EntryView key={entry.id} entry={entry} />
        ))}
      </ol>
      <form
        className='hairline-t border-border bg-foreground/[0.02] flex flex-col gap-3 p-4'
        onSubmit={post}
      >
        <Textarea
          aria-label='What happened?'
          placeholder='What happened?'
          className='min-h-16'
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
        <div className='flex flex-wrap items-center gap-3'>
          <Select value={stage} onValueChange={chooseStage}>
            <SelectTrigger
              size='sm'
              className='w-40'
              aria-label='Stage after this note'
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STAGES.map((name) => (
                <SelectItem key={name} value={name}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <label className='flex cursor-pointer items-center gap-2 text-xs'>
            <Switch checked={isPublic} onCheckedChange={setIsPublic} />
            Public
          </label>
          <Button
            type='submit'
            size='sm'
            className='ml-auto'
            disabled={!canPost}
          >
            Add to the timeline
          </Button>
        </div>
      </form>
    </section>
  );
}
