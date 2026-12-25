'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import {
  ArchiveRestoreIcon,
  CheckIcon,
  ChevronLeftIcon,
  FolderIcon,
  PinIcon,
  PinOffIcon,
  StickyNoteIcon,
  TrashIcon,
  XIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button, buttonVariants } from '@/registry/ndeko/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';

import { BlockRow, KIND_ICONS } from './block-row';
import type { BlockKind } from './data';
import { blockField, focusLater, holdTyping } from './dom';
import {
  addTag,
  append,
  BLOCK_KINDS,
  folderNameOf,
  KIND_NAMES,
  moveTo,
  openNoteOf,
  removeTag,
  renameNote,
  restore,
  togglePin,
  trash,
  wordsIn,
  type Note,
} from './model';
import type { Store } from './store';

const TAG_FIELD =
  'placeholder:text-muted-foreground focus-visible:ring-ring/25 h-6 w-24 rounded-full bg-transparent px-2 text-xs outline-none focus-visible:ring-[3px]';

const FOLDER_TRIGGER = cn(
  buttonVariants({ variant: 'ghost', size: 'sm' }),
  'text-muted-foreground min-w-0'
);

function pinLabelOf(isPinned: boolean) {
  if (isPinned) {
    return 'Unpin this note';
  }
  return 'Pin this note';
}

type NoteProps = {
  store: Store;
  note: Note;
};

function FolderMenu({ store, note }: NoteProps) {
  const { notebook, act } = store;
  const name = folderNameOf(notebook, note.folder);

  function move(folder: number | null) {
    act((current) => moveTo(current, note.id, folder));
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={FOLDER_TRIGGER}
        aria-label={`Move to another folder, now in ${name}`}
      >
        <FolderIcon />
        <span className='truncate'>{name}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent className='w-52'>
        {notebook.folders.map((choice) => (
          <DropdownMenuItem key={choice.id} onClick={() => move(choice.id)}>
            <FolderIcon />
            <span className='min-w-0 flex-1 truncate'>{choice.name}</span>
            {note.folder === choice.id && <CheckIcon />}
          </DropdownMenuItem>
        ))}
        <DropdownMenuItem
          disabled={note.folder === null}
          onClick={() => move(null)}
        >
          <XIcon />
          Take out of the folder
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function LiveTools({ store, note }: NoteProps) {
  const { act } = store;
  const { id, isPinned } = note;

  function trashNote() {
    act((notebook) => trash(notebook, id));
    toast('Note moved to the trash', {
      action: {
        label: 'Undo',
        onClick: () => act((notebook) => restore(notebook, id)),
      },
    });
  }

  return (
    <>
      <Button
        variant='ghost'
        size='icon-sm'
        aria-label={pinLabelOf(isPinned)}
        aria-pressed={isPinned}
        className='aria-pressed:text-primary-ink'
        onClick={() => act((notebook) => togglePin(notebook, id))}
      >
        {isPinned && <PinOffIcon />}
        {!isPinned && <PinIcon />}
      </Button>
      <Button
        variant='ghost'
        size='icon-sm'
        aria-label='Move this note to the trash'
        onClick={trashNote}
      >
        <TrashIcon />
      </Button>
    </>
  );
}

function TrashTools({ store, note }: NoteProps) {
  const { act } = store;
  const { id } = note;

  function askToDelete() {
    act((notebook) => ({ ...notebook, doomed: { kind: 'note', id } }));
  }

  return (
    <>
      <Button
        variant='ghost'
        size='sm'
        className='text-destructive-ink'
        onClick={askToDelete}
      >
        Delete for good
      </Button>
      <Button
        variant='outline'
        size='sm'
        onClick={() => act((notebook) => restore(notebook, id))}
      >
        <ArchiveRestoreIcon />
        Restore note
      </Button>
    </>
  );
}

function Tags({ store, note }: NoteProps) {
  const { act } = store;
  const { tags, isTrashed } = note;
  const [typed, setTyped] = useState('');

  function keep() {
    setTyped('');
    if (typed.trim() !== '') {
      act((notebook) => addTag(notebook, typed));
    }
  }

  function press(event: React.KeyboardEvent) {
    holdTyping(event);
    const endsTag = event.key === ',' || event.key === 'Enter';
    if (endsTag) {
      event.preventDefault();
      keep();
    }
  }

  return (
    <ul
      aria-label='Tags on this note'
      className='flex flex-wrap items-center gap-1'
    >
      {tags.map((tag) => (
        <li
          key={tag}
          className='bg-foreground/[0.05] text-muted-foreground flex h-6 items-center gap-0.5 rounded-full ps-2.5 pe-1 text-xs transition-opacity duration-150 starting:opacity-0'
        >
          <span className='max-w-32 truncate'>{tag}</span>
          {!isTrashed && (
            <button
              type='button'
              aria-label={`Remove the tag ${tag}`}
              className='hover:text-foreground focus-visible:ring-ring/25 grid size-5 cursor-pointer place-items-center rounded-full outline-none focus-visible:ring-[3px]'
              onClick={() => act((notebook) => removeTag(notebook, tag))}
            >
              <XIcon className='size-3' />
            </button>
          )}
        </li>
      ))}
      {!isTrashed && (
        <li>
          <input
            type='text'
            aria-label='Add a tag'
            placeholder='Add a tag'
            maxLength={24}
            className={TAG_FIELD}
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
            onBlur={keep}
            onKeyDown={press}
          />
        </li>
      )}
    </ul>
  );
}

function AddBlocks({ store }: { store: Store }) {
  const { notebook, act } = store;

  function appendBlock(kind: BlockKind) {
    const change = append(notebook, kind);
    act(() => change.notebook);
    if (change.target !== null) {
      focusLater(blockField(change.target), 'start');
    }
  }

  return (
    <div
      role='group'
      aria-label='Add a block'
      className='-ms-2 flex flex-wrap gap-0.5 pt-4'
    >
      {BLOCK_KINDS.map((kind) => {
        const KindIcon = KIND_ICONS[kind];
        return (
          <Button
            key={kind}
            variant='ghost'
            size='sm'
            className='text-muted-foreground'
            onClick={() => appendBlock(kind)}
          >
            <KindIcon />
            {KIND_NAMES[kind]}
          </Button>
        );
      })}
    </div>
  );
}

function NoteEditor({ store, note }: NoteProps) {
  const { act } = store;
  const isLocked = note.isTrashed;
  const words = countOf(wordsIn(note), 'word');

  function leave() {
    act((notebook) => ({ ...notebook, isReading: false }));
    focusLater('[aria-label="Notes"] [aria-current="true"]');
  }

  function rename(event: React.ChangeEvent<HTMLInputElement>) {
    const { value } = event.target;
    act((notebook) => renameNote(notebook, value));
  }

  function pressTitle(event: React.KeyboardEvent) {
    holdTyping(event);
    if (event.key !== 'Enter') {
      return;
    }
    event.preventDefault();
    const first = note.blocks.at(0);
    if (first) {
      focusLater(blockField(first.id), 'end');
    }
  }

  return (
    <>
      <header className='flex h-14 shrink-0 items-center gap-1 px-3'>
        <Button
          variant='ghost'
          size='icon-sm'
          className='@4xl:hidden'
          aria-label='Back to the list'
          onClick={leave}
        >
          <ChevronLeftIcon />
        </Button>
        {isLocked && (
          <>
            <p className='text-muted-foreground min-w-0 flex-1 truncate ps-2 text-[13px]'>
              In the trash
            </p>
            <TrashTools store={store} note={note} />
          </>
        )}
        {!isLocked && (
          <>
            <div className='flex min-w-0 flex-1'>
              <FolderMenu store={store} note={note} />
            </div>
            <LiveTools store={store} note={note} />
          </>
        )}
      </header>
      <div className='min-h-0 flex-1 overflow-y-auto'>
        <article className='mx-auto flex w-full max-w-2xl flex-col px-10 pt-2 pb-24'>
          <input
            data-note-title='true'
            type='text'
            aria-label='Title'
            placeholder='Untitled note'
            readOnly={isLocked}
            className='placeholder:text-muted-foreground w-full min-w-0 bg-transparent text-2xl font-semibold outline-none'
            value={note.title}
            onChange={rename}
            onKeyDown={pressTitle}
          />
          <p className='text-muted-foreground pt-1 pb-3 text-xs tabular-nums'>
            Edited {note.edited}, {words}
          </p>
          <Tags store={store} note={note} />
          <ul className='flex flex-col pt-4'>
            {note.blocks.map((block) => (
              <BlockRow
                key={block.id}
                store={store}
                block={block}
                isLocked={isLocked}
              />
            ))}
          </ul>
          {!isLocked && <AddBlocks store={store} />}
        </article>
      </div>
    </>
  );
}

export function Editor({ store }: { store: Store }) {
  const note = openNoteOf(store.notebook);
  if (!note) {
    return (
      <div className='text-muted-foreground flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center'>
        <StickyNoteIcon className='size-6' />
        <p className='text-[13px]'>Pick a note in the list to read it here.</p>
      </div>
    );
  }
  return <NoteEditor key={note.id} store={store} note={note} />;
}
