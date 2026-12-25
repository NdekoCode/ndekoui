'use client';

import { useState } from 'react';

import {
  EllipsisIcon,
  FolderOpenIcon,
  FoldersIcon,
  PencilIcon,
  StarIcon,
  TrashIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { buttonVariants } from '@/registry/ndeko/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';
import { Input } from '@/registry/ndeko/ui/input';

import { focusLater, hasCommand } from './dom';
import {
  countIn,
  KIND_NAME,
  nameProblemOf,
  open,
  rename,
  select,
  sizeWordsOf,
  startMoving,
  startRenaming,
  stopRenaming,
  toggleStar,
  type Cabinet,
  type FileItem as Item,
} from './model';
import { deleteWithUndo, Picture } from './parts';
import type { Store } from './store';

const HIT =
  'focus-visible:ring-ring/40 absolute inset-0 cursor-pointer rounded-xl outline-none focus-visible:ring-[3px]';

const TILE =
  'group/file hover:bg-foreground/[0.03] data-chosen:bg-primary/10 relative flex flex-col gap-2 rounded-xl p-2 transition-colors duration-150';

const ROW =
  'group/file hover:bg-foreground/[0.03] data-chosen:bg-primary/10 relative flex min-h-12 items-center gap-3 rounded-xl px-2 py-1.5 transition-colors duration-150';

const MENU =
  'text-muted-foreground size-7 shrink-0 opacity-0 group-hover/file:opacity-100 focus-visible:opacity-100 data-popup-open:opacity-100 pointer-coarse:opacity-100';

const MENU_TRIGGER = buttonVariants({ variant: 'ghost', size: 'icon-sm' });

function starLabelOf(isStarred: boolean) {
  if (isStarred) {
    return 'Remove the star';
  }
  return 'Add a star';
}

export function renameInPlace(store: Store, id: number) {
  store.act((cabinet) => startRenaming(cabinet, id));
  focusLater('[data-rename]');
}

function openItem(store: Store, id: number) {
  store.act((cabinet) => open(cabinet, id));
  focusLater('[data-sheet-close="preview"]');
}

export function focusFile(id: number) {
  focusLater(`[data-file="${id}"]`);
}

function weightWordsOf(cabinet: Cabinet, item: Item) {
  if (item.kind === 'folder') {
    return countOf(countIn(cabinet, item.id), 'item');
  }
  return sizeWordsOf(item.size);
}

type RenameFieldProps = {
  store: Store;
  item: Item;
};

function RenameField({ store, item }: RenameFieldProps) {
  const [typed, setTyped] = useState(item.name);
  const problem = nameProblemOf(store.cabinet, item.id, typed);
  const hasProblem = problem !== null;

  function commit() {
    store.act((cabinet) => rename(cabinet, item.id, typed));
  }

  function press(event: React.KeyboardEvent<HTMLInputElement>) {
    event.stopPropagation();
    if (event.nativeEvent.isComposing) {
      return;
    }
    if (event.key === 'Escape') {
      store.act(stopRenaming);
      focusFile(item.id);
    }
    const isAccepted = event.key === 'Enter' && !hasProblem;
    if (isAccepted) {
      commit();
      focusFile(item.id);
    }
  }

  return (
    <div className='pointer-events-auto relative z-10 flex min-w-0 flex-1 flex-col gap-1'>
      <Input
        data-rename='true'
        aria-label='New name'
        aria-invalid={hasProblem}
        className='h-7 px-2 text-[13px]'
        value={typed}
        onValueChange={setTyped}
        onKeyDown={press}
        onBlur={commit}
      />
      {hasProblem && (
        <p role='alert' className='text-destructive-ink text-xs'>
          {problem}
        </p>
      )}
    </div>
  );
}

type ItemMenuProps = {
  store: Store;
  item: Item;
  className: string;
};

function ItemMenu({ store, item, className }: ItemMenuProps) {
  const { id } = item;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(MENU_TRIGGER, MENU, className)}
        aria-label={`More for ${item.name}`}
      >
        <EllipsisIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-48'>
        <DropdownMenuItem onClick={() => openItem(store, id)}>
          <FolderOpenIcon />
          Open
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => renameInPlace(store, id)}>
          <PencilIcon />
          Rename
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => store.act((cabinet) => startMoving(cabinet, [id]))}
        >
          <FoldersIcon />
          Move to folder
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => store.act((cabinet) => toggleStar(cabinet, id))}
        >
          <StarIcon />
          {starLabelOf(item.isStarred)}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant='destructive'
          onClick={() => deleteWithUndo(store, [id])}
        >
          <TrashIcon />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

type ItemNameProps = {
  store: Store;
  item: Item;
};

function ItemName({ store, item }: ItemNameProps) {
  const isRenaming = store.cabinet.renaming === item.id;
  if (isRenaming) {
    return <RenameField store={store} item={item} />;
  }

  return (
    <span className='flex min-w-0 flex-1 items-center gap-1.5 text-[13px] font-medium'>
      <span className='truncate'>{item.name}</span>
      {item.isStarred && (
        <StarIcon className='text-warning-foreground size-3 shrink-0 fill-current' />
      )}
    </span>
  );
}

type FileItemProps = {
  store: Store;
  item: Item;
  isNarrow: boolean;
};

export function FileItem({ store, item, isNarrow }: FileItemProps) {
  const { cabinet, act } = store;
  const { id } = item;
  const isChosen = cabinet.selected.includes(id);
  const chosenMark = isChosen || undefined;
  const kindName = KIND_NAME[item.kind];
  const weight = weightWordsOf(cabinet, item);

  function press(event: React.MouseEvent) {
    const hasCommandKey = event.ctrlKey || event.metaKey;
    const adds = hasCommandKey || event.shiftKey;
    const opens = isNarrow && !adds;
    if (opens) {
      openItem(store, id);
      return;
    }
    act((current) => select(current, id, adds));
  }

  function pressKey(event: React.KeyboardEvent) {
    const opens = event.key === 'Enter' && !hasCommand(event);
    if (opens) {
      event.preventDefault();
      openItem(store, id);
    }
  }

  const hit = (
    <button
      type='button'
      data-file={id}
      className={HIT}
      aria-label={`${item.name}, ${kindName}, ${weight}`}
      aria-pressed={isChosen}
      onClick={press}
      onDoubleClick={() => openItem(store, id)}
      onKeyDown={pressKey}
    />
  );

  if (cabinet.look === 'list') {
    return (
      <li className={ROW} data-chosen={chosenMark}>
        {hit}
        <div className='pointer-events-none flex min-w-0 flex-1 items-center gap-3'>
          <Picture item={item} className='size-9 shrink-0 [&>svg]:size-4.5' />
          <ItemName store={store} item={item} />
          <span className='text-muted-foreground w-24 shrink-0 text-xs @max-5xl:hidden'>
            {kindName}
          </span>
          <span className='text-muted-foreground w-20 shrink-0 text-xs @max-5xl:hidden'>
            {item.changed}
          </span>
          <span className='text-muted-foreground w-16 shrink-0 text-end text-xs tabular-nums'>
            {weight}
          </span>
        </div>
        <ItemMenu store={store} item={item} className='relative z-10' />
      </li>
    );
  }

  return (
    <li className={TILE} data-chosen={chosenMark}>
      {hit}
      <div className='pointer-events-none'>
        <Picture item={item} className='aspect-[4/3] w-full [&>svg]:size-8' />
      </div>
      <div className='pointer-events-none flex min-w-0 items-start gap-1 ps-1'>
        <div className='flex min-w-0 flex-1 flex-col'>
          <ItemName store={store} item={item} />
          <span className='text-muted-foreground truncate text-xs tabular-nums'>
            {weight}
          </span>
        </div>
        <ItemMenu
          store={store}
          item={item}
          className='pointer-events-auto relative z-10'
        />
      </div>
    </li>
  );
}
