'use client';

import {
  ListChecksIcon,
  MenuIcon,
  PenIcon,
  PinIcon,
  SearchIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { Input } from '@/registry/ndeko/ui/input';

import { focusLater, holdTyping } from './dom';
import {
  create,
  listedOf,
  progressOf,
  read,
  snippetOf,
  titleOf,
  viewNameOf,
  type Note,
  type View,
} from './model';
import type { Store } from './store';

const ROW =
  'flex w-full min-w-0 cursor-pointer flex-col gap-0.5 rounded-lg px-3 py-2.5 text-start outline-none transition-colors duration-150 focus-visible:ring-[3px] focus-visible:ring-ring/25';

type EmptyWords = {
  title: string;
  line: string;
};

const NO_MATCH: EmptyWords = {
  title: 'No note matches',
  line: 'Try another word, or clear the search.',
};

const EMPTY_WORDS: Record<View['kind'], EmptyWords> = {
  trash: {
    title: 'The trash is empty',
    line: 'Deleted notes wait here until you clear them.',
  },
  tag: {
    title: 'No note has this tag',
    line: 'Add it from the top of a note.',
  },
  folder: {
    title: 'This folder is empty',
    line: 'Write the first note, or move one here.',
  },
  all: { title: 'No notes yet', line: 'Write the first one.' },
};

function rowToneOf(isOpen: boolean) {
  if (isOpen) {
    return 'bg-primary/10';
  }
  return 'hover:bg-foreground/[0.04]';
}

function emptyWordsOf(view: View, isSearching: boolean) {
  if (isSearching) {
    return NO_MATCH;
  }
  return EMPTY_WORDS[view.kind];
}

export function writeNote({ act }: Store) {
  act(create);
  focusLater('[data-note-title]');
}

type NoteRowProps = {
  store: Store;
  note: Note;
};

function NoteRow({ store, note }: NoteRowProps) {
  const { notebook, act } = store;
  const isOpen = notebook.open === note.id;
  const progress = progressOf(note);

  function readNote() {
    act((current) => read(current, note.id));
    focusLater('[aria-label="Back to the list"]');
  }

  return (
    <li>
      <button
        type='button'
        aria-current={isOpen || undefined}
        className={cn(ROW, rowToneOf(isOpen))}
        onClick={readNote}
      >
        <span className='flex min-w-0 items-center gap-1.5'>
          <span className='min-w-0 flex-1 truncate text-[13px] font-medium'>
            {titleOf(note)}
          </span>
          {note.isPinned && (
            <>
              <PinIcon className='text-primary-ink size-3.5 shrink-0' />
              <span className='sr-only'>Pinned</span>
            </>
          )}
        </span>
        <span className='text-muted-foreground line-clamp-2 text-xs'>
          {snippetOf(note, notebook.query)}
        </span>
        <span className='text-muted-foreground flex items-center gap-2 pt-0.5 text-xs tabular-nums'>
          <span>{note.edited}</span>
          {progress && (
            <span className='inline-flex items-center gap-1'>
              <ListChecksIcon className='size-3' />
              {`${progress.done} of ${progress.all} done`}
            </span>
          )}
        </span>
      </button>
    </li>
  );
}

type EmptyListProps = {
  store: Store;
  isSearching: boolean;
  onClear: () => void;
};

function EmptyList({ store, isSearching, onClear }: EmptyListProps) {
  const { view } = store.notebook;
  const isTrash = view.kind === 'trash';
  const canWrite = !isSearching && !isTrash;
  const { title, line } = emptyWordsOf(view, isSearching);

  return (
    <div className='flex flex-col items-center gap-1 px-6 py-16 text-center'>
      <p className='text-sm font-medium'>{title}</p>
      <p className='text-muted-foreground text-[13px] text-balance'>{line}</p>
      {isSearching && (
        <Button variant='outline' size='sm' className='mt-3' onClick={onClear}>
          Clear search
        </Button>
      )}
      {canWrite && (
        <Button
          variant='outline'
          size='sm'
          className='mt-3'
          onClick={() => writeNote(store)}
        >
          Write a note
        </Button>
      )}
    </div>
  );
}

type NoteListProps = {
  store: Store;
  onOpenNav: () => void;
};

export function NoteList({ store, onOpenNav }: NoteListProps) {
  const { notebook, act } = store;
  const notes = listedOf(notebook);
  const isSearching = notebook.query.trim() !== '';
  const isTrash = notebook.view.kind === 'trash';
  const hasTrash = notebook.notes.some((note) => note.isTrashed);

  function search(query: string) {
    act((current) => ({ ...current, query }));
  }

  function askToEmpty() {
    act((current) => ({ ...current, doomed: { kind: 'trash' } }));
  }

  function press(event: React.KeyboardEvent) {
    holdTyping(event);
    if (event.key === 'Escape') {
      search('');
    }
  }

  return (
    <div className='flex min-h-0 w-full flex-1 flex-col'>
      <header className='flex shrink-0 flex-col gap-2 p-3 pb-2'>
        <div className='flex h-9 items-center gap-1.5'>
          <Button
            variant='ghost'
            size='icon'
            className='@4xl:hidden'
            aria-label='Open folders and tags'
            data-sheet-open='folders'
            onClick={onOpenNav}
          >
            <MenuIcon />
          </Button>
          <div className='min-w-0 flex-1 ps-1'>
            <h1 className='truncate text-sm font-semibold'>
              {viewNameOf(notebook)}
            </h1>
            <p className='text-muted-foreground text-xs tabular-nums'>
              {countOf(notes.length, 'note')}
            </p>
          </div>
          {isTrash && (
            <Button
              variant='ghost'
              size='sm'
              disabled={!hasTrash}
              onClick={askToEmpty}
            >
              Empty trash
            </Button>
          )}
          {!isTrash && (
            <Button
              variant='ghost'
              size='icon'
              aria-label='New note'
              onClick={() => writeNote(store)}
            >
              <PenIcon />
            </Button>
          )}
        </div>
        <div role='search' className='relative'>
          <SearchIcon className='text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2' />
          <Input
            type='search'
            data-note-search='true'
            aria-label='Search in these notes'
            placeholder='Search in these notes'
            className='ps-8'
            value={notebook.query}
            onValueChange={search}
            onKeyDown={press}
          />
        </div>
      </header>
      {notes.length === 0 && (
        <EmptyList
          store={store}
          isSearching={isSearching}
          onClear={() => search('')}
        />
      )}
      <ul className='flex min-h-0 flex-1 flex-col gap-px overflow-y-auto px-2 pb-3'>
        {notes.map((note) => (
          <NoteRow key={note.id} store={store} note={note} />
        ))}
      </ul>
    </div>
  );
}
