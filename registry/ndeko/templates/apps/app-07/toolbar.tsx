'use client';

import {
  ArrowUpDownIcon,
  ChevronRightIcon,
  FolderPlusIcon,
  FoldersIcon,
  MenuIcon,
  SearchIcon,
  TrashIcon,
  UploadIcon,
  XIcon,
} from '@/registry/ndeko/lib/icons';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button, buttonVariants } from '@/registry/ndeko/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';
import { Input } from '@/registry/ndeko/ui/input';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';

import { HOME } from './data';
import { focusLater } from './dom';
import {
  addFolder,
  clearSelection,
  goTo,
  nameOf,
  search,
  shownOf,
  startMoving,
  startUpload,
  titleOf,
  trailOf,
  type Look,
  type Order,
} from './model';
import { deleteWithUndo } from './parts';
import type { Store } from './store';

const CRUMB =
  'hover:text-foreground aria-[current]:text-foreground focus-visible:ring-ring/40 text-muted-foreground min-w-0 cursor-pointer truncate rounded-md px-1.5 py-1 text-sm font-medium outline-none transition-colors duration-150 focus-visible:ring-[3px]';

const ORDER_TRIGGER = buttonVariants({ variant: 'ghost', size: 'icon-sm' });

const LOOKS: Segment<Look>[] = [
  { value: 'grid', label: 'Grid' },
  { value: 'list', label: 'List' },
];

export function createFolder(store: Store) {
  store.act(addFolder);
  focusLater('[data-rename]');
}

type ToolbarProps = {
  store: Store;
};

type CrumbProps = ToolbarProps & {
  folder: number;
  isLast: boolean;
};

function currentOf(isLast: boolean) {
  if (isLast) {
    return 'page';
  }
  return undefined;
}

function Crumb({ store, folder, isLast }: CrumbProps) {
  const isHome = folder === HOME;

  return (
    <li className='flex min-w-0 items-center'>
      {!isHome && (
        <ChevronRightIcon className='text-muted-foreground size-3.5 shrink-0' />
      )}
      <button
        type='button'
        className={CRUMB}
        aria-current={currentOf(isLast)}
        onClick={() => store.act((cabinet) => goTo(cabinet, folder))}
      >
        {nameOf(store.cabinet, folder)}
      </button>
    </li>
  );
}

function Trail({ store }: ToolbarProps) {
  const { cabinet } = store;
  const isSearching = cabinet.query.trim() !== '';
  const isStarred = cabinet.place === 'starred';
  const hasTrail = !isSearching && !isStarred;
  const trail = trailOf(cabinet);
  const last = trail.at(-1);

  return (
    <nav aria-label='Where you are' className='min-w-0 flex-1'>
      {!hasTrail && (
        <p className='truncate px-1.5 text-sm font-medium'>
          {titleOf(cabinet)}
        </p>
      )}
      {hasTrail && (
        <ol className='flex min-w-0 items-center'>
          {trail.map((folder) => (
            <Crumb
              key={folder}
              store={store}
              folder={folder}
              isLast={folder === last}
            />
          ))}
        </ol>
      )}
    </nav>
  );
}

function SearchField({ store }: ToolbarProps) {
  function change(query: string) {
    store.act((cabinet) => search(cabinet, query));
  }

  function press(event: React.KeyboardEvent) {
    event.stopPropagation();
    if (event.key === 'Escape') {
      change('');
    }
  }

  return (
    <div className='relative w-full @6xl:w-56'>
      <SearchIcon className='text-muted-foreground pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2' />
      <Input
        type='search'
        data-file-search='true'
        aria-label='Search all files'
        placeholder='Search all files'
        className='h-9 ps-8'
        value={store.cabinet.query}
        onValueChange={change}
        onKeyDown={press}
      />
    </div>
  );
}

function OrderMenu({ store }: ToolbarProps) {
  function change(order: Order) {
    store.act((cabinet) => ({ ...cabinet, order }));
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={ORDER_TRIGGER}
        aria-label='Sort the files'
      >
        <ArrowUpDownIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-44'>
        <DropdownMenuRadioGroup
          value={store.cabinet.order}
          onValueChange={change}
        >
          <DropdownMenuRadioItem value='name'>By name</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value='kind'>By kind</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value='largest'>
            Largest first
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Selection({ store }: ToolbarProps) {
  const { selected } = store.cabinet;

  return (
    <>
      <span className='min-w-0 flex-1 truncate px-1.5 text-[13px] tabular-nums'>
        {selected.length} selected
      </span>
      <Button
        variant='ghost'
        size='sm'
        onClick={() => store.act((cabinet) => startMoving(cabinet, selected))}
      >
        <FoldersIcon />
        Move
      </Button>
      <Button
        variant='ghost'
        size='sm'
        onClick={() => deleteWithUndo(store, selected)}
      >
        <TrashIcon />
        Delete
      </Button>
      <Button
        variant='ghost'
        size='icon-sm'
        aria-label='Clear the selection'
        onClick={() => store.act(clearSelection)}
      >
        <XIcon />
      </Button>
    </>
  );
}

export function Toolbar({ store }: ToolbarProps) {
  const { cabinet, act } = store;
  const hasSeveral = cabinet.selected.length > 1;

  function openNav() {
    act((current) => ({ ...current, isNavOpen: true }));
    focusLater('[data-sheet-close="folders"]');
  }

  function changeLook(look: Look) {
    act((current) => ({ ...current, look }));
  }

  return (
    <header className='flex shrink-0 flex-col gap-2 px-3 pt-3 pb-2 @4xl:px-4'>
      <div className='flex flex-wrap items-center gap-2 @6xl:flex-nowrap'>
        <Button
          variant='ghost'
          size='icon-sm'
          className='@4xl:hidden'
          aria-label='Open the folders'
          data-sheet-open='folders'
          onClick={openNav}
        >
          <MenuIcon />
        </Button>
        <Trail store={store} />
        <Button variant='outline' size='sm' onClick={() => createFolder(store)}>
          <FolderPlusIcon />
          New folder
        </Button>
        <Button size='sm' onClick={() => act(startUpload)}>
          <UploadIcon />
          Upload
        </Button>
        <SearchField store={store} />
      </div>
      <div className='flex h-9 items-center gap-1'>
        {hasSeveral && <Selection store={store} />}
        {!hasSeveral && (
          <>
            <span className='text-muted-foreground flex-1 px-1.5 text-[13px] tabular-nums'>
              {countOf(shownOf(cabinet).length, 'item')}
            </span>
            <OrderMenu store={store} />
            <Segments
              label='Show files as'
              value={cabinet.look}
              segments={LOOKS}
              onValueChange={changeLook}
            />
          </>
        )}
      </div>
    </header>
  );
}
