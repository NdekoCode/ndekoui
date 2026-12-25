'use client';

import {
  FoldersIcon,
  PencilIcon,
  StarIcon,
  TrashIcon,
} from '@/registry/ndeko/lib/icons';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';

import { renameInPlace } from './file-item';
import {
  countIn,
  KIND_NAME,
  nameOf,
  onlySelectedOf,
  selectedWeightOf,
  sizeWordsOf,
  startMoving,
  toggleStar,
  weightOf,
  type FileItem,
} from './model';
import { deleteWithUndo, Picture } from './parts';
import type { Store } from './store';

type FactProps = {
  label: string;
  value: string;
};

function Fact({ label, value }: FactProps) {
  return (
    <div className='flex items-baseline justify-between gap-3 py-1.5 text-[13px]'>
      <dt className='text-muted-foreground'>{label}</dt>
      <dd className='min-w-0 truncate tabular-nums'>{value}</dd>
    </div>
  );
}

type OneItemProps = {
  store: Store;
  item: FileItem;
};

function Actions({ store, item }: OneItemProps) {
  const { id } = item;

  return (
    <div className='flex items-center gap-1'>
      <Button
        variant='outline'
        size='sm'
        className='flex-1'
        onClick={() => renameInPlace(store, id)}
      >
        <PencilIcon />
        Rename
      </Button>
      <Button
        variant='ghost'
        size='icon-sm'
        className='aria-pressed:text-warning-foreground aria-pressed:[&>svg]:fill-current'
        aria-label='Star'
        aria-pressed={item.isStarred}
        onClick={() => store.act((cabinet) => toggleStar(cabinet, id))}
      >
        <StarIcon />
      </Button>
      <Button
        variant='ghost'
        size='icon-sm'
        aria-label='Move to folder'
        onClick={() => store.act((cabinet) => startMoving(cabinet, [id]))}
      >
        <FoldersIcon />
      </Button>
      <Button
        variant='ghost'
        size='icon-sm'
        aria-label='Delete'
        onClick={() => deleteWithUndo(store, [id])}
      >
        <TrashIcon />
      </Button>
    </div>
  );
}

function OneItem({ store, item }: OneItemProps) {
  const { cabinet } = store;
  const isFolder = item.kind === 'folder';
  const inside = countOf(countIn(cabinet, item.id), 'item');

  return (
    <>
      <Picture
        item={item}
        className='aspect-[4/3] w-full shrink-0 rounded-xl [&>svg]:size-12'
      />
      <div className='flex flex-col gap-0.5'>
        <h2 className='text-[15px] font-semibold text-balance break-words'>
          {item.name}
        </h2>
        <p className='text-muted-foreground text-xs'>{KIND_NAME[item.kind]}</p>
      </div>
      <Actions store={store} item={item} />
      {item.excerpt && (
        <p className='bg-foreground/[0.04] rounded-lg p-3 text-[13px] leading-5 text-pretty'>
          {item.excerpt}
        </p>
      )}
      <dl className='divide-border/60 flex flex-col divide-y'>
        <Fact label='Size' value={sizeWordsOf(weightOf(cabinet, item))} />
        {isFolder && <Fact label='Holds' value={inside} />}
        <Fact label='Changed' value={item.changed} />
        <Fact label='Kept in' value={nameOf(cabinet, item.parent)} />
      </dl>
    </>
  );
}

function SeveralItems({ store }: PreviewProps) {
  const { cabinet } = store;
  const count = cabinet.selected.length;
  if (count === 0) {
    return (
      <>
        <h2 className='text-[15px] font-semibold'>Nothing selected</h2>
        <p className='text-muted-foreground text-[13px] text-balance'>
          Choose a file to see what it holds. Press Enter to open a folder.
        </p>
      </>
    );
  }

  return (
    <>
      <h2 className='text-[15px] font-semibold'>{countOf(count, 'item')}</h2>
      <p className='text-muted-foreground text-[13px] tabular-nums'>
        {sizeWordsOf(selectedWeightOf(cabinet))} together
      </p>
    </>
  );
}

type PreviewProps = {
  store: Store;
};

export function Preview({ store }: PreviewProps) {
  const item = onlySelectedOf(store.cabinet);

  return (
    <div className='flex min-h-0 w-full flex-1 flex-col gap-4 overflow-y-auto p-1'>
      {item && <OneItem store={store} item={item} />}
      {!item && <SeveralItems store={store} />}
    </div>
  );
}
