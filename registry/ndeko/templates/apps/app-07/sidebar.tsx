'use client';

import { FolderIcon, HouseIcon, StarIcon } from '@/registry/ndeko/lib/icons';

import { HOME, STORAGE_KB } from './data';
import { focusLater } from './dom';
import {
  foldersOf,
  goTo,
  KIND_COLOR,
  nameOf,
  percentOf,
  sizeWordsOf,
  STORED_KINDS,
  usedBy,
  usedOf,
  type Cabinet,
  type Kind,
  type Place,
} from './model';
import { KIND_ICON, kindStyleOf } from './parts';
import type { Store } from './store';

const LINK =
  'hover:bg-foreground/[0.04] aria-[current]:bg-primary/10 aria-[current]:text-primary-ink focus-visible:ring-ring/40 flex h-8 w-full min-w-0 cursor-pointer items-center gap-2 rounded-md px-2 text-start text-[13px] outline-none transition-colors duration-150 focus-visible:ring-[3px] [&>svg]:size-4 [&>svg]:shrink-0';

function currentOf(isHere: boolean) {
  if (isHere) {
    return 'page';
  }
  return undefined;
}

type PlaceLinkProps = {
  store: Store;
  place: Place;
  name: string;
  depth?: number;
  children: React.ReactNode;
};

function PlaceLink({
  store,
  place,
  name,
  depth = 0,
  children,
}: PlaceLinkProps) {
  const isHere = store.cabinet.place === place;
  const indent = depth * 0.75 + 0.5;

  function showPlace() {
    store.act((cabinet) => goTo(cabinet, place));
    focusLater('[data-sheet-open="folders"]');
  }

  return (
    <li>
      <button
        type='button'
        className={LINK}
        style={{ paddingInlineStart: `${indent}rem` }}
        aria-current={currentOf(isHere)}
        onClick={showPlace}
      >
        {children}
        <span className='truncate'>{name}</span>
      </button>
    </li>
  );
}

const PLURAL_NAME: Record<Kind, string> = {
  folder: 'Folders',
  image: 'Pictures',
  document: 'Documents',
  sheet: 'Spreadsheets',
  audio: 'Sounds',
  video: 'Videos',
};

type StorageProps = {
  cabinet: Cabinet;
};

type StoredKindProps = StorageProps & {
  kind: Kind;
};

function StoredKind({ cabinet, kind }: StoredKindProps) {
  const KindIcon = KIND_ICON[kind];

  return (
    <li
      className='flex items-center gap-2 text-xs [&>svg]:size-3.5 [&>svg]:text-[var(--kind)]'
      style={kindStyleOf(kind)}
    >
      <KindIcon />
      <span className='flex-1'>{PLURAL_NAME[kind]}</span>
      <span className='text-muted-foreground tabular-nums'>
        {sizeWordsOf(usedBy(cabinet, kind))}
      </span>
    </li>
  );
}

function Storage({ cabinet }: StorageProps) {
  const used = sizeWordsOf(usedOf(cabinet));
  const total = sizeWordsOf(STORAGE_KB);

  return (
    <section className='bg-card hairline-ring ring-border flex shrink-0 flex-col gap-2.5 rounded-xl p-3 shadow-[0_1px_2px_rgb(0_0_0/0.04)]'>
      <div className='flex flex-col'>
        <h2 className='text-[13px] font-medium'>Storage</h2>
        <p className='text-muted-foreground text-xs tabular-nums'>
          {used} of {total} used
        </p>
      </div>
      <div
        aria-hidden='true'
        className='bg-foreground/[0.06] flex h-2 gap-px overflow-hidden rounded-full'
      >
        {STORED_KINDS.map((kind) => (
          <span
            key={kind}
            className='h-full'
            style={{
              width: `${percentOf(cabinet, kind).toFixed(2)}%`,
              backgroundColor: KIND_COLOR[kind],
            }}
          />
        ))}
      </div>
      <ul className='flex flex-col gap-1'>
        {STORED_KINDS.map((kind) => (
          <StoredKind key={kind} cabinet={cabinet} kind={kind} />
        ))}
      </ul>
    </section>
  );
}

type SidebarProps = {
  store: Store;
};

export function Sidebar({ store }: SidebarProps) {
  const { cabinet } = store;

  return (
    <div className='flex min-h-0 w-full flex-1 flex-col gap-4'>
      <nav aria-label='Folders' className='min-h-0 flex-1 overflow-y-auto p-1'>
        <ul className='flex flex-col gap-px'>
          <PlaceLink store={store} place={HOME} name='My files'>
            <HouseIcon />
          </PlaceLink>
          <PlaceLink store={store} place='starred' name='Starred'>
            <StarIcon />
          </PlaceLink>
        </ul>
        <h2 className='text-muted-foreground px-2 pt-4 pb-1 text-xs font-medium'>
          Folders
        </h2>
        <ul className='flex flex-col gap-px'>
          {foldersOf(cabinet).map(({ id, depth }) => (
            <PlaceLink
              key={id}
              store={store}
              place={id}
              name={nameOf(cabinet, id)}
              depth={depth}
            >
              <FolderIcon />
            </PlaceLink>
          ))}
        </ul>
      </nav>
      <Storage cabinet={cabinet} />
    </div>
  );
}
