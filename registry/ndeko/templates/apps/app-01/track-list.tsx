'use client';

import { toast } from 'sonner';

import {
  DiscIcon,
  EllipsisIcon,
  ListIcon,
  PlayIcon,
  PlaylistIcon,
  PlusIcon,
  TrashIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { buttonVariants } from '@/registry/ndeko/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';
import { LevelBars } from '@/registry/ndeko/ui/level-bars';

import { albumOf, type Track } from './data';
import {
  addToPlaylist,
  clockOf,
  go,
  isCurrentTrack,
  playFrom,
  queueLast,
  queueNext,
  removeFromPlaylist,
  toggle,
  type Page,
  type Playlist,
} from './model';
import { LikeButton } from './parts';
import type { Store } from './store';

const ROW =
  'group/row relative flex items-center gap-1 rounded-lg pe-1 transition-colors duration-150 hover:bg-foreground/[0.04] focus-within:bg-foreground/[0.04] data-current:bg-primary/[0.07]';

const PLAY =
  'flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 text-start outline-none focus-visible:ring-[3px] focus-visible:ring-ring/25';

const TRIGGER = cn(
  buttonVariants({ variant: 'ghost', size: 'icon-sm' }),
  'text-muted-foreground rounded-full'
);

function titleToneOf(isCurrent: boolean) {
  if (isCurrent) {
    return 'text-primary-ink';
  }
  return 'text-foreground';
}

type TrackMenuProps = {
  store: Store;
  track: Track;
  playlist?: number;
};

function TrackMenu({ store, track, playlist }: TrackMenuProps) {
  const { player, act } = store;
  const album: Page = { kind: 'album', id: track.album };
  const hasPlaylists = player.playlists.length > 0;
  const isInPlaylist = playlist !== undefined;

  function playNext() {
    act((current) => queueNext(current, track.id));
    toast(`${track.title} plays next`);
  }

  function playLast() {
    act((current) => queueLast(current, track.id));
    toast(`${track.title} added to the queue`);
  }

  function addTo({ id, name, tracks }: Playlist) {
    if (tracks.includes(track.id)) {
      toast(`Already in ${name}`);
      return;
    }
    act((current) => addToPlaylist(current, id, track.id));
    toast.success(`Added to ${name}`);
  }

  function removeTrack() {
    if (isInPlaylist) {
      act((current) => removeFromPlaylist(current, playlist, track.id));
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={TRIGGER}
        aria-label={`More for ${track.title}`}
      >
        <EllipsisIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-52'>
        <DropdownMenuItem onClick={playNext}>
          <ListIcon />
          Play next
        </DropdownMenuItem>
        <DropdownMenuItem onClick={playLast}>
          <PlaylistIcon />
          Add to queue
        </DropdownMenuItem>
        {hasPlaylists && (
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <PlusIcon />
              Add to playlist
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              {player.playlists.map((choice) => (
                <DropdownMenuItem key={choice.id} onClick={() => addTo(choice)}>
                  {choice.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => act((current) => go(current, album))}>
          <DiscIcon />
          Go to album
        </DropdownMenuItem>
        {isInPlaylist && (
          <DropdownMenuItem onClick={removeTrack}>
            <TrashIcon />
            Remove from playlist
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

type TrackMarkProps = {
  number: number;
  isCurrent: boolean;
  isPlaying: boolean;
};

function TrackMark({ number, isCurrent, isPlaying }: TrackMarkProps) {
  return (
    <span className='text-muted-foreground grid w-6 shrink-0 place-items-center text-xs tabular-nums [&>*]:col-start-1 [&>*]:row-start-1'>
      {isCurrent && (
        <LevelBars isActive={isPlaying} count={3} className='h-3 gap-0.5' />
      )}
      {!isCurrent && (
        <>
          <span className='transition-opacity duration-150 group-focus-within/row:opacity-0 group-hover/row:opacity-0'>
            {number}
          </span>
          <PlayIcon className='text-foreground size-3.5 opacity-0 transition-opacity duration-150 group-focus-within/row:opacity-100 group-hover/row:opacity-100' />
        </>
      )}
    </span>
  );
}

type TrackListProps = {
  store: Store;
  tracks: readonly Track[];
  playlist?: number;
  showsAlbum?: boolean;
};

export function TrackList({
  store,
  tracks,
  playlist,
  showsAlbum = false,
}: TrackListProps) {
  const { player, act } = store;
  const ids = tracks.map((track) => track.id);

  function press(index: number) {
    act((current) => {
      if (isCurrentTrack(current, ids[index])) {
        return toggle(current);
      }
      return playFrom(current, ids, index);
    });
  }

  return (
    <ol className='flex flex-col gap-px'>
      {tracks.map((track, index) => {
        const album = albumOf(track.album);
        const isCurrent = isCurrentTrack(player, track.id);
        return (
          <li
            key={track.id}
            className={ROW}
            data-current={isCurrent || undefined}
          >
            <button type='button' className={PLAY} onClick={() => press(index)}>
              <TrackMark
                number={index + 1}
                isCurrent={isCurrent}
                isPlaying={player.isPlaying}
              />
              <span className='flex min-w-0 flex-1 flex-col'>
                <span
                  className={cn(
                    'truncate text-[13px] font-medium',
                    titleToneOf(isCurrent)
                  )}
                >
                  {track.title}
                </span>
                <span className='text-muted-foreground truncate text-xs'>
                  {album.artist}
                </span>
              </span>
              {showsAlbum && (
                <span className='text-muted-foreground hidden w-40 truncate text-xs @3xl/page:block'>
                  {album.title}
                </span>
              )}
            </button>
            <LikeButton store={store} track={track} />
            <span className='text-muted-foreground w-10 text-end text-xs tabular-nums'>
              {clockOf(track.seconds)}
            </span>
            <TrackMenu store={store} track={track} playlist={playlist} />
          </li>
        );
      })}
    </ol>
  );
}
