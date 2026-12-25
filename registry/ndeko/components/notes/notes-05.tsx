'use client';

import { useState } from 'react';

import { TagIcon, XIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';

import { CARD, ENTER, NOTES, type Note } from './_parts/library';

const TAGS = ['Planning', 'Research', 'Farm', 'Home'];

const TAG_BUTTON =
  'hairline-ring ring-border bg-card focus-visible:ring-ring/40 flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2 text-xs outline-none transition-[background-color,color,scale] duration-150 hover:bg-foreground/[0.04] focus-visible:ring-[3px] active:scale-[0.97] aria-pressed:bg-primary/10 aria-pressed:text-primary-ink aria-pressed:ring-primary/30 disabled:pointer-events-none disabled:opacity-50';

const ADD_TAG =
  'text-muted-foreground hover:text-foreground hover:bg-foreground/5 focus-visible:ring-ring/25 flex size-6 cursor-pointer items-center justify-center rounded-md outline-none transition-colors focus-visible:ring-[3px] [&_svg]:size-3.5';

type Mode = 'any' | 'all';

const MODES: readonly Segment<Mode>[] = [
  { value: 'any', label: 'Any tag' },
  { value: 'all', label: 'All tags' },
];

function matches(note: Note, chosen: readonly string[], mode: Mode) {
  if (chosen.length === 0) {
    return true;
  }
  if (mode === 'all') {
    return chosen.every((tag) => note.tags.includes(tag));
  }
  return chosen.some((tag) => note.tags.includes(tag));
}

function toggledTags(tags: readonly string[], tag: string) {
  if (tags.includes(tag)) {
    return tags.filter((kept) => kept !== tag);
  }
  return [...tags, tag];
}

type TagMenuProps = {
  note: Note;
  onToggle: (tag: string) => void;
};

function TagMenu({ note, onToggle }: TagMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={ADD_TAG}
        aria-label={`Change the tags of ${note.title}`}
      >
        <TagIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        {TAGS.map((tag) => (
          <DropdownMenuCheckboxItem
            key={tag}
            checked={note.tags.includes(tag)}
            onCheckedChange={() => onToggle(tag)}
          >
            {tag}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function Notes05() {
  const [notes, setNotes] = useState(() => NOTES.slice(0, 6));
  const [chosen, setChosen] = useState<readonly string[]>([]);
  const [mode, setMode] = useState<Mode>('any');
  const kept = notes.filter((note) => matches(note, chosen, mode));

  function countWith(tag: string) {
    return notes.filter((note) => note.tags.includes(tag)).length;
  }

  function retag(target: Note, tag: string) {
    const next = notes.map((note) => {
      if (note !== target) {
        return note;
      }
      return { ...note, tags: toggledTags(note.tags, tag) };
    });
    setNotes(next);
  }

  return (
    <section
      aria-label='Notes by tag'
      className='flex w-full max-w-3xl flex-col gap-4'
    >
      <div className='flex flex-wrap items-center gap-2'>
        {TAGS.map((tag) => (
          <button
            key={tag}
            type='button'
            className={TAG_BUTTON}
            aria-pressed={chosen.includes(tag)}
            onClick={() => setChosen(toggledTags(chosen, tag))}
          >
            {tag}
            <span className='text-muted-foreground tabular-nums'>
              {countWith(tag)}
            </span>
          </button>
        ))}
        <Segments
          className='ml-auto'
          label='How tags combine'
          value={mode}
          segments={MODES}
          onValueChange={setMode}
        />
      </div>
      <div className='flex h-7 items-center gap-2'>
        <p role='status' className='text-muted-foreground text-xs tabular-nums'>
          {countOf(kept.length, 'note')}
        </p>
        {chosen.length > 0 && (
          <Button variant='ghost' size='sm' onClick={() => setChosen([])}>
            <XIcon />
            Clear filters
          </Button>
        )}
      </div>
      {kept.length === 0 && (
        <div
          className={cn(
            CARD,
            'text-muted-foreground px-6 py-12 text-center text-[13px] text-pretty'
          )}
        >
          No note carries this mix of tags. Switch to any tag, or clear the
          filters.
        </div>
      )}
      <ul className='grid gap-3 sm:grid-cols-2'>
        {kept.map((note) => (
          <li
            key={note.id}
            className={cn(CARD, ENTER, 'flex flex-col gap-2 p-4')}
          >
            <h3 className='truncate text-sm font-medium'>{note.title}</h3>
            <p className='text-muted-foreground line-clamp-2 text-[13px]'>
              {note.body}
            </p>
            <div className='mt-auto flex min-h-6 items-center gap-1.5 pt-1'>
              {note.tags.map((tag) => (
                <Badge key={tag} variant='secondary'>
                  {tag}
                </Badge>
              ))}
              <div className='ml-auto'>
                <TagMenu note={note} onToggle={(tag) => retag(note, tag)} />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
