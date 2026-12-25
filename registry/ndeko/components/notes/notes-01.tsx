'use client';

import { useState } from 'react';

import {
  ArrowLeftIcon,
  SearchIcon,
  StickyNoteIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { Input } from '@/registry/ndeko/ui/input';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';

import { CARD, ENTER, NOTES, type Note } from './_parts/library';
import { MarkedText } from './_parts/marked-text';

const SHELL =
  'w-full max-w-3xl overflow-hidden sm:grid sm:h-[26rem] sm:grid-cols-[17rem_1fr]';

const ROW =
  'flex w-full cursor-pointer flex-col gap-0.5 rounded-md px-2.5 py-2 text-left outline-none transition-colors duration-150 hover:bg-foreground/[0.04] focus-visible:ring-[3px] focus-visible:ring-ring/25 data-selected:bg-foreground/[0.06]';

const LIST_PANE =
  'flex min-h-0 flex-col gap-2 p-2 sm:bg-foreground/[0.02] data-covered:hidden sm:data-covered:flex';

const READ_PANE =
  'flex min-h-0 flex-col overflow-y-auto p-5 data-closed:hidden sm:data-closed:flex';

const STEPS_BY_KEY: Record<string, number> = { ArrowDown: 1, ArrowUp: -1 };

function foundNotes(query: string) {
  const needle = query.trim().toLowerCase();
  return NOTES.filter((note) => {
    const isInTitle = note.title.toLowerCase().includes(needle);
    const isInBody = note.body.toLowerCase().includes(needle);
    return isInTitle || isInBody;
  });
}

function resultTextOf(query: string, count: number) {
  if (query.trim() === '') {
    return '';
  }
  return `${countOf(count, 'note')} found`;
}

type NoteRowProps = {
  note: Note;
  query: string;
  isSelected: boolean;
  onOpen: () => void;
};

function NoteRow({ note, query, isSelected, onOpen }: NoteRowProps) {
  return (
    <button
      type='button'
      className={ROW}
      data-selected={isSelected || undefined}
      aria-current={isSelected || undefined}
      onClick={onOpen}
    >
      <span className='w-full truncate text-[13px] font-medium'>
        <MarkedText text={note.title} query={query} />
      </span>
      <span className='text-muted-foreground line-clamp-2 text-xs'>
        <MarkedText text={note.body} query={query} />
      </span>
      <span className='text-muted-foreground mt-0.5 text-[11px] tabular-nums'>
        {note.edited}
      </span>
    </button>
  );
}

function NotePage({ note, query }: { note: Note; query: string }) {
  return (
    <article className={cn(ENTER, 'flex flex-col gap-3')}>
      <p className='text-muted-foreground text-xs'>Edited {note.edited}</p>
      <h3 className='text-lg font-semibold text-balance'>
        <MarkedText text={note.title} query={query} />
      </h3>
      <div className='flex flex-wrap gap-1.5'>
        {note.tags.map((tag) => (
          <Badge key={tag} variant='secondary'>
            {tag}
          </Badge>
        ))}
      </div>
      <p className='text-sm leading-6 whitespace-pre-line'>
        <MarkedText text={note.body} query={query} />
      </p>
    </article>
  );
}

export default function Notes01() {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(NOTES[0].id);
  const [isReading, setIsReading] = useState(false);
  const found = foundNotes(query);
  const kept = found.find((note) => note.id === selected);
  const shown = kept ?? found.at(0);

  function open(note: Note) {
    setSelected(note.id);
    setIsReading(true);
  }

  function pressKey(event: React.KeyboardEvent) {
    if (event.key === 'Escape') {
      setQuery('');
      return;
    }
    if (event.key === 'Enter') {
      setIsReading(true);
      return;
    }
    const step = STEPS_BY_KEY[event.key];
    if (!step) {
      return;
    }
    event.preventDefault();
    const index = found.findIndex((note) => note === shown);
    const next = found[index + step];
    if (next) {
      setSelected(next.id);
    }
  }

  return (
    <section aria-label='Notes' className={cn(CARD, SHELL)}>
      <div className={LIST_PANE} data-covered={isReading || undefined}>
        <div className='relative'>
          <SearchIcon className='text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2' />
          <Input
            className='pl-8'
            type='search'
            placeholder='Search notes'
            aria-label='Search notes'
            value={query}
            onValueChange={(text) => setQuery(text)}
            onKeyDown={pressKey}
          />
        </div>
        <LiveRegion message={resultTextOf(query, found.length)} />
        {found.length === 0 && (
          <div className='flex flex-1 flex-col items-center justify-center gap-3 px-4 py-10 text-center'>
            <p className='text-muted-foreground text-[13px] text-pretty'>
              No note mentions this. Try a shorter word.
            </p>
            <Button variant='outline' size='sm' onClick={() => setQuery('')}>
              Clear the search
            </Button>
          </div>
        )}
        <ul className='flex min-h-0 flex-col gap-0.5 overflow-y-auto'>
          {found.map((note) => (
            <li key={note.id}>
              <NoteRow
                note={note}
                query={query}
                isSelected={note === shown}
                onOpen={() => open(note)}
              />
            </li>
          ))}
        </ul>
      </div>
      <div className={READ_PANE} data-closed={!isReading || undefined}>
        <Button
          variant='ghost'
          size='sm'
          className='mb-3 -ml-2 w-fit sm:hidden'
          onClick={() => setIsReading(false)}
        >
          <ArrowLeftIcon />
          All notes
        </Button>
        {shown && <NotePage key={shown.id} note={shown} query={query} />}
        {!shown && (
          <div className='text-muted-foreground m-auto flex flex-col items-center gap-2 text-[13px]'>
            <StickyNoteIcon className='size-5' />
            Nothing to preview
          </div>
        )}
      </div>
    </section>
  );
}
