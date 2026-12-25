'use client';

import { useState } from 'react';

import {
  FileTextIcon,
  GlobeIcon,
  PlusIcon,
  RefreshCwIcon,
  Trash2Icon,
  UndoIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { Input } from '@/registry/ndeko/ui/input';
import { Switch } from '@/registry/ndeko/ui/switch';

import {
  STARTING_SOURCES,
  cleanAddress,
  finished,
  newSource,
  problemWith,
  type Source,
  type SourceState,
} from './data';
import { ENTER, HINT, PanelCard, WELL, useDelay } from './panel';
import { SearchTest } from './search-test';

const READ_MS = 1800;

const STATE_BADGES = {
  ready: { label: 'Ready', variant: 'success' },
  reading: { label: 'Reading', variant: 'info' },
  failed: { label: 'Asks for a password', variant: 'destructive' },
} as const;

function lineOf(source: Source) {
  const passages = countOf(source.passages, 'passage');
  return `${source.kind}, ${passages}. ${source.age}`;
}

function summaryOf(sources: Source[]) {
  const used = sources.filter((source) => source.isUsed);
  const total = used.reduce((sum, source) => sum + source.passages, 0);
  const names = countOf(used.length, 'source');
  const passages = countOf(total, 'passage');
  return `${names} in use, ${passages}`;
}

function refreshLabelOf(state: SourceState) {
  if (state === 'failed') {
    return 'Try again';
  }
  return 'Read again';
}

function spinClassOf(isReading: boolean) {
  if (isReading) {
    return 'animate-spin motion-reduce:animate-none';
  }
  return undefined;
}

type SourceRowProps = {
  source: Source;
  onChange: (source: Source) => void;
  onRemove: () => void;
};

function SourceRow({ source, onChange, onRemove }: SourceRowProps) {
  const isReading = source.state === 'reading';
  const isWebsite = source.kind === 'Website';
  const badge = STATE_BADGES[source.state];

  useDelay(isReading, READ_MS, () => onChange(finished(source)));

  return (
    <li
      className={cn(
        WELL,
        ENTER,
        'grid grid-cols-[1.25rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 p-3'
      )}
    >
      <span aria-hidden='true' className='text-muted-foreground [&_svg]:size-4'>
        {isWebsite && <GlobeIcon />}
        {!isWebsite && <FileTextIcon />}
      </span>
      <div className='min-w-0'>
        <p className='truncate text-[13px] font-medium'>{source.name}</p>
        <p className={cn(HINT, 'tabular-nums')}>{lineOf(source)}</p>
      </div>
      <Switch
        checked={source.isUsed}
        disabled={source.state !== 'ready'}
        aria-label={`Use ${source.name}`}
        onCheckedChange={(isUsed) => onChange({ ...source, isUsed })}
      />
      <div className='col-span-2 col-start-2 flex flex-wrap items-center gap-1'>
        <Badge variant={badge.variant} className='me-auto'>
          {badge.label}
        </Badge>
        <div className='ms-auto flex items-center gap-1'>
          <Button
            size='sm'
            variant='ghost'
            disabled={isReading}
            onClick={() => onChange({ ...source, state: 'reading' })}
          >
            <RefreshCwIcon className={spinClassOf(isReading)} />
            {refreshLabelOf(source.state)}
          </Button>
          <Button
            size='icon-sm'
            variant='ghost'
            aria-label={`Remove ${source.name}`}
            onClick={onRemove}
          >
            <Trash2Icon />
          </Button>
        </div>
      </div>
    </li>
  );
}

type Removed = {
  place: number;
  source: Source;
};

export default function AiStudioBlock04() {
  const [sources, setSources] = useState(STARTING_SOURCES);
  const [nextId, setNextId] = useState(STARTING_SOURCES.length);
  const [address, setAddress] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const [removed, setRemoved] = useState<Removed | null>(null);

  function changeAddress(next: string) {
    setAddress(next);
    setProblem(null);
  }

  function add(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = cleanAddress(address);
    const found = problemWith(name, sources);
    setProblem(found);
    if (found !== null) {
      return;
    }
    setSources([newSource(nextId, name), ...sources]);
    setNextId(nextId + 1);
    setAddress('');
  }

  function change(next: Source) {
    setSources((current) =>
      current.map((source) => {
        if (source.id !== next.id) {
          return source;
        }
        return next;
      })
    );
  }

  function remove(place: number) {
    setRemoved({ place, source: sources[place] });
    setSources(sources.toSpliced(place, 1));
  }

  function bringBack() {
    if (!removed) {
      return;
    }
    setSources(sources.toSpliced(removed.place, 0, removed.source));
    setRemoved(null);
  }

  return (
    <div className='bg-background text-foreground @container min-h-dvh w-full'>
      <div className='mx-auto flex max-w-6xl flex-col gap-5 p-4 @3xl:p-6'>
        <header className='flex flex-col gap-0.5'>
          <h1 className='text-lg font-semibold'>What the assistant knows</h1>
          <p className='text-muted-foreground text-[13px]'>
            Fjord Bikes. Add a source, switch it on, then ask a question to see
            what it finds.
          </p>
        </header>
        <div className='grid gap-4 @4xl:grid-cols-[minmax(0,1fr)_22rem] @4xl:items-start'>
          <PanelCard
            title='Sources'
            hint={summaryOf(sources)}
            note='Fictional sources. No address is visited.'
            action={
              removed && (
                <Button size='sm' variant='ghost' onClick={bringBack}>
                  <UndoIcon />
                  Bring back the last one
                </Button>
              )
            }
          >
            <form className='flex flex-col gap-1.5' onSubmit={add}>
              <div className='flex gap-1.5'>
                <Input
                  value={address}
                  aria-label='Address of a website'
                  aria-invalid={problem !== null}
                  placeholder='blog.fjordbikes.example'
                  onValueChange={changeAddress}
                />
                <Button type='submit' variant='outline'>
                  <PlusIcon />
                  Add website
                </Button>
              </div>
              {problem && (
                <p role='alert' className='text-destructive-ink text-xs'>
                  {problem}
                </p>
              )}
            </form>
            {sources.length === 0 && (
              <p className='text-muted-foreground py-12 text-center text-[13px]'>
                No source yet. The assistant only knows what you add here.
              </p>
            )}
            <ul className='flex flex-col gap-1.5'>
              {sources.map((source, place) => (
                <SourceRow
                  key={source.id}
                  source={source}
                  onChange={change}
                  onRemove={() => remove(place)}
                />
              ))}
            </ul>
          </PanelCard>
          <SearchTest sources={sources} />
        </div>
      </div>
    </div>
  );
}
