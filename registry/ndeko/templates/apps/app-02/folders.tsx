'use client';

import { useState } from 'react';

import {
  FolderIcon,
  FolderPlusIcon,
  HashIcon,
  NoteEditIcon,
  StickyNoteIcon,
  TrashIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { Input } from '@/registry/ndeko/ui/input';

import { focusLater, holdTyping } from './dom';
import {
  ALL_NOTES,
  countIn,
  createFolder,
  folderProblemOf,
  isSameView,
  show,
  tagsOf,
  TRASH,
  type View,
} from './model';
import type { Store } from './store';

const ROW =
  'flex h-8 w-full min-w-0 cursor-pointer items-center gap-2 rounded-md px-2 text-start text-[13px] outline-none transition-colors duration-150 focus-visible:ring-[3px] focus-visible:ring-ring/25 [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-muted-foreground';

const TAG =
  'inline-flex h-7 max-w-full cursor-pointer items-center gap-0.5 rounded-full px-2.5 text-xs outline-none transition-[background-color,color,scale] duration-150 active:scale-[0.97] focus-visible:ring-[3px] focus-visible:ring-ring/25 [&>svg]:size-3 [&>svg]:shrink-0';

const FOLDERS_OPENER = '[data-sheet-open="folders"]';

const NAMING_OPENER = '[aria-label="New folder"]:not([inert] *)';

function rowToneOf(isCurrent: boolean) {
  if (isCurrent) {
    return 'bg-foreground/[0.07] font-medium';
  }
  return 'hover:bg-foreground/[0.04]';
}

function tagToneOf(isCurrent: boolean) {
  if (isCurrent) {
    return 'bg-foreground text-background';
  }
  return 'bg-foreground/[0.05] text-muted-foreground hover:text-foreground';
}

function currentOf(isCurrent: boolean) {
  if (isCurrent) {
    return 'page';
  }
  return undefined;
}

function showView({ act }: Store, view: View) {
  act((notebook) => show(notebook, view));
  focusLater(FOLDERS_OPENER);
}

type ViewRowProps = {
  store: Store;
  view: View;
  label: string;
  children: React.ReactNode;
};

function ViewRow({ store, view, label, children }: ViewRowProps) {
  const { notebook } = store;
  const isCurrent = isSameView(notebook.view, view);

  return (
    <li>
      <button
        type='button'
        aria-current={currentOf(isCurrent)}
        className={cn(ROW, rowToneOf(isCurrent))}
        onClick={() => showView(store, view)}
      >
        {children}
        <span className='min-w-0 flex-1 truncate'>{label}</span>
        <span className='text-muted-foreground text-xs font-normal tabular-nums'>
          {countIn(notebook, view)}
        </span>
      </button>
    </li>
  );
}

type NewFolderProps = {
  store: Store;
  onClose: () => void;
};

function NewFolder({ store, onClose }: NewFolderProps) {
  const { notebook, act } = store;
  const [name, setName] = useState('');
  const [problem, setProblem] = useState<string | null>(null);

  function close() {
    onClose();
    focusLater(NAMING_OPENER);
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const found = folderProblemOf(notebook, name);
    if (found) {
      setProblem(found);
      return;
    }
    act((current) => createFolder(current, name));
    close();
    focusLater(FOLDERS_OPENER);
  }

  function press(event: React.KeyboardEvent) {
    holdTyping(event);
    if (event.key === 'Escape') {
      event.stopPropagation();
      close();
    }
  }

  function change(text: string) {
    setName(text);
    setProblem(null);
  }

  return (
    <form onSubmit={submit} className='flex flex-col gap-1.5 px-1 py-1'>
      <Input
        data-new-folder='true'
        aria-label='Folder name'
        aria-invalid={problem !== null}
        placeholder='Folder name, then Enter'
        value={name}
        onValueChange={change}
        onKeyDown={press}
      />
      {problem && (
        <p role='alert' className='text-destructive-ink px-1 text-xs'>
          {problem}
        </p>
      )}
    </form>
  );
}

type TagButtonProps = {
  store: Store;
  tag: string;
};

function TagButton({ store, tag }: TagButtonProps) {
  const view: View = { kind: 'tag', tag };
  const isCurrent = isSameView(store.notebook.view, view);

  return (
    <button
      type='button'
      aria-pressed={isCurrent}
      className={cn(TAG, tagToneOf(isCurrent))}
      onClick={() => showView(store, view)}
    >
      <HashIcon />
      <span className='truncate'>{tag}</span>
    </button>
  );
}

export function Folders({ store }: { store: Store }) {
  const { notebook } = store;
  const [isNaming, setIsNaming] = useState(false);
  const tags = tagsOf(notebook);

  function openNaming() {
    setIsNaming(true);
    focusLater('[data-new-folder]');
  }

  return (
    <div className='flex min-h-0 w-full flex-1 flex-col gap-4 overflow-y-auto'>
      <div className='flex h-8 shrink-0 items-center gap-2 px-2'>
        <NoteEditIcon className='text-primary-ink size-4.5' />
        <span className='text-sm font-semibold'>Inkwell Row</span>
      </div>
      <ul className='flex flex-col gap-px'>
        <ViewRow store={store} view={ALL_NOTES} label='All notes'>
          <StickyNoteIcon />
        </ViewRow>
        <ViewRow store={store} view={TRASH} label='Trash'>
          <TrashIcon />
        </ViewRow>
      </ul>
      <nav aria-label='Folders' className='flex flex-col gap-px'>
        <div className='flex h-7 items-center justify-between ps-2'>
          <h2 className='text-muted-foreground text-xs font-medium'>Folders</h2>
          <Button
            variant='ghost'
            size='icon-sm'
            aria-label='New folder'
            aria-expanded={isNaming}
            onClick={openNaming}
          >
            <FolderPlusIcon />
          </Button>
        </div>
        {isNaming && (
          <NewFolder store={store} onClose={() => setIsNaming(false)} />
        )}
        <ul className='flex flex-col gap-px'>
          {notebook.folders.map((folder) => (
            <ViewRow
              key={folder.id}
              store={store}
              view={{ kind: 'folder', id: folder.id }}
              label={folder.name}
            >
              <FolderIcon />
            </ViewRow>
          ))}
        </ul>
      </nav>
      {tags.length > 0 && (
        <section aria-label='Tags' className='flex flex-col gap-1.5 px-2'>
          <h2 className='text-muted-foreground text-xs font-medium'>Tags</h2>
          <div className='flex flex-wrap gap-1'>
            {tags.map((tag) => (
              <TagButton key={tag} store={store} tag={tag} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
