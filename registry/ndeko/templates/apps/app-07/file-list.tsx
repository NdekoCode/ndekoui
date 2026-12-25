'use client';

import { FolderOpenIcon, SearchIcon } from '@/registry/ndeko/lib/icons';

import { hasCommand, isFromLayer } from './dom';
import { FileItem, focusFile } from './file-item';
import {
  neighbourOf,
  select,
  shownOf,
  titleOf,
  type Cabinet,
  type Look,
  type Place,
} from './model';
import type { Store } from './store';

const TILE_PX = 144;

const GAP_PX = 8;

const LIST_LOOK: Record<Look, string> = {
  grid: 'grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-2',
  list: 'flex flex-col gap-px',
};

function columnsOf(look: Look, width: number) {
  if (look === 'list') {
    return 1;
  }
  const columns = Math.floor((width + GAP_PX) / (TILE_PX + GAP_PX));
  return Math.max(columns, 1);
}

function stepOf(key: string, columns: number) {
  switch (key) {
    case 'ArrowLeft':
      return -1;
    case 'ArrowRight':
      return 1;
    case 'ArrowUp':
      return -columns;
    case 'ArrowDown':
      return columns;
    default:
      return 0;
  }
}

function emptyWordsOf(place: Place) {
  if (place === 'starred') {
    return {
      title: 'Nothing starred yet',
      hint: 'Add a star from the menu of a file.',
    };
  }
  return {
    title: 'This folder is empty',
    hint: 'Upload files or move some here.',
  };
}

type NothingProps = {
  cabinet: Cabinet;
};

function Nothing({ cabinet }: NothingProps) {
  const query = cabinet.query.trim();
  const isSearching = query !== '';
  const { title, hint } = emptyWordsOf(cabinet.place);

  return (
    <div className='text-muted-foreground flex flex-1 flex-col items-center justify-center gap-1 p-6 text-center'>
      {isSearching && (
        <>
          <SearchIcon className='mb-2 size-6' />
          <p className='text-foreground text-sm font-medium'>
            No file called {query}
          </p>
          <p className='text-[13px]'>Try a shorter word.</p>
        </>
      )}
      {!isSearching && (
        <>
          <FolderOpenIcon className='mb-2 size-6' />
          <p className='text-foreground text-sm font-medium'>{title}</p>
          <p className='text-[13px]'>{hint}</p>
        </>
      )}
    </div>
  );
}

type FileListProps = {
  store: Store;
  isNarrow: boolean;
};

export function FileList({ store, isNarrow }: FileListProps) {
  const { cabinet, act } = store;
  const items = shownOf(cabinet);
  const isEmpty = items.length === 0;

  function press(event: React.KeyboardEvent<HTMLUListElement>) {
    const hasModifier = hasCommand(event) || event.altKey;
    const isIgnored = hasModifier || isFromLayer(event);
    if (isIgnored) {
      return;
    }
    const width = event.currentTarget.clientWidth;
    const columns = columnsOf(cabinet.look, width);
    const step = stepOf(event.key, columns);
    if (step === 0) {
      return;
    }
    event.preventDefault();
    const next = neighbourOf(cabinet, step);
    act((current) => select(current, next, false));
    focusFile(next);
  }

  return (
    <div className='flex min-h-0 flex-1 flex-col overflow-y-auto px-2 pb-24 @4xl:px-3'>
      {isEmpty && <Nothing cabinet={cabinet} />}
      {!isEmpty && (
        <ul
          aria-label={titleOf(cabinet)}
          className={LIST_LOOK[cabinet.look]}
          onKeyDown={press}
        >
          {items.map((item) => (
            <FileItem
              key={item.id}
              store={store}
              item={item}
              isNarrow={isNarrow}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
