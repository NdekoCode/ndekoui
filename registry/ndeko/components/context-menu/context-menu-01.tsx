'use client';

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type SyntheticEvent,
} from 'react';

import {
  CopyIcon,
  FileTextIcon,
  FolderIcon,
  FolderOpenIcon,
  PencilIcon,
  Trash2Icon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from '@/registry/ndeko/ui/context-menu';
import { EmptyState } from '@/registry/ndeko/ui/empty-state';
import { Input } from '@/registry/ndeko/ui/input';

const CARD =
  'bg-card hairline-ring ring-border w-full min-w-0 max-w-sm rounded-xl p-1.5 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const ROW =
  'focus-visible:ring-ring/25 flex h-11 w-full cursor-default items-center gap-3 rounded-lg px-2.5 text-left transition-colors duration-150 outline-none select-none focus-visible:ring-[3px]';

const ROW_ON = 'bg-foreground/[0.06]';

const ROW_OFF = 'hover:bg-foreground/[0.03]';

/** Lets the closing menu give the focus back before the field takes it. */
const FOCUS_DELAY_MS = 200;

const FOLDERS = ['Contracts', 'Invoices', 'Archive'];

const NO_ACTION = 'Right press a file to act on it.';

type FileEntry = { id: number; name: string; folder: string; size: string };

const FIRST_FILES: readonly FileEntry[] = [
  { id: 1, name: 'Lease renewal.pdf', folder: 'Contracts', size: '412 KB' },
  { id: 2, name: 'Studio quote.pdf', folder: 'Invoices', size: '88 KB' },
  { id: 3, name: 'Site photos notes.txt', folder: 'Archive', size: '6 KB' },
  { id: 4, name: 'Insurance 2026.pdf', folder: 'Contracts', size: '1.2 MB' },
];

function copyNameOf(name: string) {
  const dot = name.lastIndexOf('.');
  if (dot < 0) {
    return `${name} copy`;
  }
  const stem = name.slice(0, dot);
  const ending = name.slice(dot);
  return `${stem} copy${ending}`;
}

function duplicatedOf(files: readonly FileEntry[], file: FileEntry) {
  const highest = Math.max(...files.map((listed) => listed.id));
  const copy = { ...file, id: highest + 1, name: copyNameOf(file.name) };
  const place = files.indexOf(file) + 1;
  return files.toSpliced(place, 0, copy);
}

function changedOf(
  files: readonly FileEntry[],
  id: number,
  change: Partial<FileEntry>
) {
  return files.map((file) => {
    if (file.id !== id) {
      return file;
    }
    return { ...file, ...change };
  });
}

function rowToneOf(isSelected: boolean) {
  if (isSelected) {
    return ROW_ON;
  }
  return ROW_OFF;
}

type RenameRowProps = {
  name: string;
  onSave: (name: string) => void;
  onCancel: () => void;
};

function RenameRow({ name, onSave, onCancel }: RenameRowProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(name);
  const wanted = text.trim();

  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), FOCUS_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  function save(event: SyntheticEvent) {
    event.preventDefault();
    if (wanted) {
      onSave(wanted);
    }
  }

  function pressKey(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      onCancel();
    }
  }

  return (
    <form className='flex h-11 items-center gap-1 px-1' onSubmit={save}>
      <Input
        ref={inputRef}
        className='flex-1'
        aria-label={`New name for ${name}`}
        value={text}
        onValueChange={setText}
        onKeyDown={pressKey}
      />
      <Button type='button' variant='ghost' onClick={onCancel}>
        Cancel
      </Button>
      <Button type='submit' disabled={!wanted}>
        Save
      </Button>
    </form>
  );
}

type FileRowProps = {
  file: FileEntry;
  isSelected: boolean;
  onSelect: () => void;
};

function FileRow({ file, isSelected, onSelect }: FileRowProps) {
  return (
    <button
      type='button'
      aria-pressed={isSelected}
      className={cn(ROW, rowToneOf(isSelected))}
      onPointerDown={onSelect}
      onFocus={onSelect}
    >
      <FileTextIcon className='text-muted-foreground size-4 shrink-0' />
      <span className='min-w-0 flex-1 truncate text-[13px]'>{file.name}</span>
      <span className='text-muted-foreground shrink-0 text-xs'>
        {file.folder}
      </span>
      <span className='text-muted-foreground w-14 shrink-0 text-right text-xs tabular-nums'>
        {file.size}
      </span>
    </button>
  );
}

export default function ContextMenu01() {
  const [files, setFiles] = useState(FIRST_FILES);
  const [target, setTarget] = useState(1);
  const [renaming, setRenaming] = useState<number | null>(null);
  const [before, setBefore] = useState<readonly FileEntry[] | null>(null);
  const [status, setStatus] = useState(NO_ACTION);
  const isEmpty = files.length === 0;
  const current = files.find((file) => file.id === target);

  function change(next: readonly FileEntry[], text: string) {
    setBefore(files);
    setFiles(next);
    setStatus(text);
  }

  function duplicate() {
    if (current) {
      change(duplicatedOf(files, current), `${current.name} duplicated`);
    }
  }

  function remove() {
    if (current) {
      const next = files.filter((file) => file !== current);
      change(next, `${current.name} deleted`);
    }
  }

  function moveTo(folder: string) {
    if (current) {
      const next = changedOf(files, current.id, { folder });
      change(next, `${current.name} moved to ${folder}`);
    }
  }

  function rename(id: number, name: string) {
    setRenaming(null);
    change(changedOf(files, id, { name }), `Renamed to ${name}`);
  }

  function restore() {
    if (before) {
      setFiles(before);
    }
    setBefore(null);
    setStatus('Last change undone');
  }

  return (
    <div className={CARD}>
      <ContextMenu>
        <ContextMenuTrigger disabled={isEmpty}>
          {isEmpty && (
            <EmptyState
              title='This folder is empty'
              description='Undo the last change to bring the file back.'
              icon={<FolderOpenIcon />}
            />
          )}
          <ul className='flex flex-col'>
            {files.map((file) => (
              <li key={file.id}>
                {file.id === renaming ? (
                  <RenameRow
                    name={file.name}
                    onSave={(name) => rename(file.id, name)}
                    onCancel={() => setRenaming(null)}
                  />
                ) : (
                  <FileRow
                    file={file}
                    isSelected={file.id === target}
                    onSelect={() => setTarget(file.id)}
                  />
                )}
              </li>
            ))}
          </ul>
        </ContextMenuTrigger>
        <ContextMenuContent label='File actions'>
          <ContextMenuItem onClick={() => setRenaming(target)}>
            <PencilIcon />
            Rename
            <ContextMenuShortcut>R</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem onClick={duplicate}>
            <CopyIcon />
            Duplicate
            <ContextMenuShortcut>D</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuSub>
            <ContextMenuSubTrigger>
              <FolderIcon />
              Move to
            </ContextMenuSubTrigger>
            <ContextMenuSubContent>
              {FOLDERS.map((folder) => (
                <ContextMenuItem
                  key={folder}
                  disabled={folder === current?.folder}
                  onClick={() => moveTo(folder)}
                >
                  {folder}
                </ContextMenuItem>
              ))}
            </ContextMenuSubContent>
          </ContextMenuSub>
          <ContextMenuSeparator />
          <ContextMenuItem variant='destructive' onClick={remove}>
            <Trash2Icon />
            Delete
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <div className='flex h-9 items-center justify-between gap-2 ps-2.5'>
        <p
          aria-live='polite'
          className='text-muted-foreground min-w-0 truncate text-xs'
        >
          {status}
        </p>
        {before && (
          <Button variant='ghost' size='sm' onClick={restore}>
            Undo
          </Button>
        )}
      </div>
    </div>
  );
}
