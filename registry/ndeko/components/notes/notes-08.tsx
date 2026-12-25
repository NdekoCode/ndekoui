'use client';

import { Fragment, useState } from 'react';
import { toast } from 'sonner';

import { HistoryIcon, RotateCcwIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { Switch } from '@/registry/ndeko/ui/switch';

import { CARD, ENTER } from './_parts/library';
import { diffOf, type DiffWord } from './_parts/word-diff';

const SHELL = 'grid w-full max-w-3xl overflow-hidden sm:grid-cols-[1fr_16rem]';

const VERSION =
  'flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-left outline-none transition-colors duration-150 hover:bg-foreground/[0.04] focus-visible:ring-[3px] focus-visible:ring-ring/25 aria-pressed:bg-foreground/[0.06]';

const ADDED =
  'bg-success/15 text-success-foreground rounded-[3px] no-underline';

const REMOVED =
  'bg-destructive/10 text-destructive-ink rounded-[3px] line-through';

type Version = {
  id: number;
  author: string;
  at: string;
  note: string;
  text: string;
};

const FIRST_VERSIONS: readonly Version[] = [
  {
    id: 4,
    author: 'Mira Solberg',
    at: 'Today, 11:20',
    note: 'Moved the start time',
    text: 'Doors open at nine and the first talk starts at ten. Lunch is served in the courtyard, with a tent in case of rain. Speakers send their slides by Thursday evening.',
  },
  {
    id: 3,
    author: 'Ilan Brandt',
    at: 'Today, 09:05',
    note: 'Added the rain plan',
    text: 'Doors open at nine and the first talk starts at half past nine. Lunch is served in the courtyard, with a tent in case of rain. Speakers send their slides by Friday.',
  },
  {
    id: 2,
    author: 'Mira Solberg',
    at: 'Yesterday, 17:48',
    note: 'Wrote the lunch part',
    text: 'Doors open at nine and the first talk starts at half past nine. Lunch is served in the courtyard. Speakers send their slides by Friday.',
  },
  {
    id: 1,
    author: 'Noor Haddad',
    at: 'Mon 14 Dec, 10:12',
    note: 'First draft',
    text: 'Doors open at nine. Speakers send their slides by Friday.',
  },
];

function countOfChange(words: readonly DiffWord[], change: DiffWord['change']) {
  return words.filter((word) => word.change === change).length;
}

type WordProps = {
  word: DiffWord;
  showsChange: boolean;
};

function Word({ word, showsChange }: WordProps) {
  if (showsChange && word.change === 'added') {
    return <ins className={ADDED}>{word.text}</ins>;
  }
  if (showsChange && word.change === 'removed') {
    return <del className={REMOVED}>{word.text}</del>;
  }
  return word.text;
}

type VersionRowProps = {
  version: Version;
  isLatest: boolean;
  isSelected: boolean;
  onPick: () => void;
};

function VersionRow({
  version,
  isLatest,
  isSelected,
  onPick,
}: VersionRowProps) {
  return (
    <li className={ENTER}>
      <button
        type='button'
        className={VERSION}
        aria-pressed={isSelected}
        onClick={onPick}
      >
        <Avatar seed={version.author} className='size-6' />
        <span className='flex min-w-0 flex-1 flex-col'>
          <span className='truncate text-[13px]'>{version.note}</span>
          <span className='text-muted-foreground truncate text-xs tabular-nums'>
            {version.at}
          </span>
        </span>
        {isLatest && <Badge variant='success'>Current</Badge>}
      </button>
    </li>
  );
}

export default function Notes08() {
  const [versions, setVersions] = useState(FIRST_VERSIONS);
  const [selected, setSelected] = useState(FIRST_VERSIONS[0].id);
  const [showsChanges, setShowsChanges] = useState(true);
  const picked = versions.find((version) => version.id === selected);
  const shown = picked ?? versions[0];
  const index = versions.indexOf(shown);
  const olderText = versions[index + 1]?.text ?? '';
  const words = diffOf(olderText, shown.text);
  const added = countOfChange(words, 'added');
  const removed = countOfChange(words, 'removed');
  const shownWords = words.filter(
    (word) => showsChanges || word.change !== 'removed'
  );

  function restore() {
    const id = versions[0].id + 1;
    const restored: Version = {
      id,
      author: 'Mira Solberg',
      at: 'Just now',
      note: `Restored from ${shown.at}`,
      text: shown.text,
    };
    setVersions([restored, ...versions]);
    setSelected(id);

    function undo() {
      setVersions((current) => current.filter((version) => version.id !== id));
      setSelected(shown.id);
    }

    toast.success('Version restored', {
      action: { label: 'Undo', onClick: undo },
    });
  }

  return (
    <section aria-label='Version history' className={cn(CARD, SHELL)}>
      <div className='flex flex-col gap-4 p-5'>
        <div className='flex flex-col gap-1'>
          <h3 className='text-lg font-semibold'>Open day, running order</h3>
          <p
            role='status'
            className='text-muted-foreground text-xs tabular-nums'
          >
            {shown.author}: {added} added, {removed} removed
          </p>
        </div>
        <p className='min-h-36 text-sm leading-7'>
          {shownWords.map((word, place) => (
            <Fragment key={place}>
              <Word word={word} showsChange={showsChanges} />{' '}
            </Fragment>
          ))}
        </p>
        <div className='mt-auto flex flex-wrap items-center justify-between gap-3'>
          <label className='flex cursor-pointer items-center gap-2 text-[13px]'>
            <Switch checked={showsChanges} onCheckedChange={setShowsChanges} />
            Show changes
          </label>
          <Button size='sm' disabled={index === 0} onClick={restore}>
            <RotateCcwIcon />
            Restore this version
          </Button>
        </div>
      </div>
      <aside className='bg-foreground/[0.02] flex flex-col gap-2 p-2 sm:min-h-80'>
        <h4 className='text-muted-foreground flex items-center gap-1.5 px-2.5 pt-2 text-xs'>
          <HistoryIcon className='size-3.5' />
          Versions
        </h4>
        <ul className='flex flex-col gap-0.5'>
          {versions.map((version) => (
            <VersionRow
              key={version.id}
              version={version}
              isLatest={version === versions[0]}
              isSelected={version === shown}
              onPick={() => setSelected(version.id)}
            />
          ))}
        </ul>
      </aside>
    </section>
  );
}
