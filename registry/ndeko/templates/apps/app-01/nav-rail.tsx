'use client';

import { useState } from 'react';

import {
  DiscIcon,
  HeartIcon,
  MusicIcon,
  PlusIcon,
  Volume2Icon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { Input } from '@/registry/ndeko/ui/input';
import { MeshTile } from '@/registry/ndeko/ui/mesh-tile';

import { focusLater, holdTyping } from './dom';
import {
  createPlaylist,
  go,
  isSamePage,
  isSearching,
  LIBRARY,
  LIKED,
  nameProblemOf,
  playingOf,
  type Page,
  type Player,
  type Playlist,
} from './model';
import type { Store } from './store';

const ROW =
  'flex w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-start text-[13px] outline-none transition-colors duration-150 focus-visible:ring-[3px] focus-visible:ring-ring/25';

const TILE =
  'keycap-3d text-muted-foreground grid size-8 shrink-0 place-items-center rounded-md';

const LIBRARY_OPENER = '[data-sheet-open="library"]';

const NAMING_OPENER = '[aria-label="New playlist"]:not([inert] *)';

function rowToneOf(isCurrent: boolean) {
  if (isCurrent) {
    return 'bg-foreground/[0.07] font-medium';
  }
  return 'hover:bg-foreground/[0.04]';
}

function currentOf(isCurrent: boolean) {
  if (isCurrent) {
    return 'page';
  }
  return undefined;
}

type NavRowProps = {
  store: Store;
  page: Page;
  label: string;
  meta: string;
  isSounding?: boolean;
  children: React.ReactNode;
};

function NavRow({
  store,
  page,
  label,
  meta,
  isSounding = false,
  children,
}: NavRowProps) {
  const { player, act } = store;
  const isCurrent = isSamePage(player.page, page) && !isSearching(player);

  function press() {
    act((current) => go(current, page));
    focusLater(LIBRARY_OPENER);
  }

  return (
    <li>
      <button
        type='button'
        aria-current={currentOf(isCurrent)}
        className={cn(ROW, rowToneOf(isCurrent))}
        onClick={press}
      >
        {children}
        <span className='flex min-w-0 flex-1 flex-col'>
          <span className='truncate'>{label}</span>
          <span className='text-muted-foreground truncate text-xs font-normal'>
            {meta}
          </span>
        </span>
        {isSounding && (
          <Volume2Icon className='text-primary-ink size-3.5 shrink-0' />
        )}
      </button>
    </li>
  );
}

type NewPlaylistProps = {
  store: Store;
  onClose: () => void;
};

function NewPlaylist({ store, onClose }: NewPlaylistProps) {
  const { player, act } = store;
  const [name, setName] = useState('');
  const [problem, setProblem] = useState<string | null>(null);

  function close() {
    onClose();
    focusLater(NAMING_OPENER);
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const found = nameProblemOf(player, name);
    if (found) {
      setProblem(found);
      return;
    }
    act((current) => createPlaylist(current, name));
    close();
    focusLater(LIBRARY_OPENER);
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
    <form
      onSubmit={submit}
      className='bg-foreground/[0.04] flex flex-col gap-2 rounded-lg p-2 transition-opacity duration-200 starting:opacity-0'
    >
      <Input
        data-new-playlist='true'
        aria-label='Playlist name'
        aria-invalid={problem !== null}
        placeholder='Playlist name'
        value={name}
        onValueChange={change}
        onKeyDown={press}
      />
      {problem && (
        <p role='alert' className='text-destructive-ink text-xs'>
          {problem}
        </p>
      )}
      <div className='flex justify-end gap-1.5'>
        <Button type='button' variant='ghost' size='sm' onClick={close}>
          Cancel
        </Button>
        <Button type='submit' size='sm'>
          Create playlist
        </Button>
      </div>
    </form>
  );
}

function isSoundingIn(player: Player, playlist: Playlist) {
  const track = playingOf(player);
  if (!track || !player.isPlaying) {
    return false;
  }
  return playlist.tracks.includes(track.id);
}

type NavRailProps = {
  store: Store;
};

export function NavRail({ store }: NavRailProps) {
  const { player } = store;
  const [isNaming, setIsNaming] = useState(false);
  const hasPlaylists = player.playlists.length > 0;

  function openNaming() {
    setIsNaming(true);
    focusLater('[data-new-playlist]');
  }

  return (
    <div className='flex min-h-0 w-full flex-1 flex-col gap-4'>
      <div className='flex h-9 shrink-0 items-center gap-2 px-2'>
        <DiscIcon className='text-primary-ink size-5' />
        <span className='text-sm font-semibold'>Hushwave</span>
      </div>
      <ul className='flex flex-col gap-px'>
        <NavRow
          store={store}
          page={LIBRARY}
          label='Albums'
          meta='Your collection'
        >
          <span className={TILE}>
            <MusicIcon className='size-4' />
          </span>
        </NavRow>
        <NavRow
          store={store}
          page={LIKED}
          label='Liked songs'
          meta={countOf(player.liked.length, 'song')}
        >
          <span className={TILE}>
            <HeartIcon className='size-4' />
          </span>
        </NavRow>
      </ul>
      <nav
        aria-label='Playlists'
        className='flex min-h-0 flex-1 flex-col gap-1'
      >
        <div className='flex h-7 shrink-0 items-center justify-between ps-2'>
          <h2 className='text-muted-foreground text-xs font-medium'>
            Playlists
          </h2>
          <Button
            variant='ghost'
            size='icon-sm'
            aria-label='New playlist'
            aria-expanded={isNaming}
            onClick={openNaming}
          >
            <PlusIcon />
          </Button>
        </div>
        {isNaming && (
          <NewPlaylist store={store} onClose={() => setIsNaming(false)} />
        )}
        <ul className='-mx-1 flex min-h-0 flex-1 flex-col gap-px overflow-y-auto px-1 pb-1'>
          {player.playlists.map((playlist) => (
            <NavRow
              key={playlist.id}
              store={store}
              page={{ kind: 'playlist', id: playlist.id }}
              label={playlist.name}
              meta={countOf(playlist.tracks.length, 'song')}
              isSounding={isSoundingIn(player, playlist)}
            >
              <MeshTile seed={playlist.name} className='size-8 rounded-md' />
            </NavRow>
          ))}
        </ul>
        {!hasPlaylists && (
          <p className='text-muted-foreground px-2 text-xs'>
            No playlists yet. Create the first one.
          </p>
        )}
      </nav>
    </div>
  );
}
