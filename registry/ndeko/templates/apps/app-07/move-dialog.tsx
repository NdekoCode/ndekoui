'use client';

import { FolderIcon } from '@/registry/ndeko/lib/icons';
import { countOf } from '@/registry/ndeko/lib/words';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/registry/ndeko/ui/dialog';

import { HOME } from './data';
import { foldersOf, movedTo, nameOf } from './model';
import { moveWithUndo } from './parts';
import type { Store } from './store';

const CHOICE =
  'hover:bg-foreground/[0.05] focus-visible:ring-ring/40 flex h-9 w-full cursor-pointer items-center gap-2 rounded-md px-2 text-start text-sm outline-none transition-colors duration-150 focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-45';

type FolderChoiceProps = {
  store: Store;
  folder: number;
  indent: number;
};

function FolderChoice({ store, folder, indent }: FolderChoiceProps) {
  const canMove = movedTo(store.cabinet, folder).length > 0;

  return (
    <li>
      <button
        type='button'
        className={CHOICE}
        style={{ paddingInlineStart: `${indent}rem` }}
        disabled={!canMove}
        onClick={() => moveWithUndo(store, folder)}
      >
        <FolderIcon className='text-primary-ink size-4 shrink-0' />
        <span className='truncate'>{nameOf(store.cabinet, folder)}</span>
      </button>
    </li>
  );
}

type MoveDialogProps = {
  store: Store;
};

export function MoveDialog({ store }: MoveDialogProps) {
  const { cabinet, act } = store;

  function changeOpen(isMoving: boolean) {
    act((current) => ({ ...current, isMoving }));
  }

  return (
    <Dialog open={cabinet.isMoving} onOpenChange={changeOpen}>
      <DialogContent className='sm:max-w-sm'>
        <DialogHeader>
          <DialogTitle>
            Move {countOf(cabinet.moving.length, 'item')}
          </DialogTitle>
          <DialogDescription>Choose the folder to move to.</DialogDescription>
        </DialogHeader>
        <ul className='-mx-2 flex max-h-72 flex-col gap-px overflow-y-auto p-1'>
          <FolderChoice store={store} folder={HOME} indent={0.5} />
          {foldersOf(cabinet).map(({ id, depth }) => (
            <FolderChoice
              key={id}
              store={store}
              folder={id}
              indent={depth + 1.5}
            />
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
