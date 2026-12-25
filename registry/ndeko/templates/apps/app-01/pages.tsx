'use client';

import { toast } from 'sonner';

import {
  HeartIcon,
  MusicIcon,
  PauseIcon,
  PlayIcon,
  SearchIcon,
  TrashIcon,
} from '@/registry/ndeko/lib/icons';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { MeshTile } from '@/registry/ndeko/ui/mesh-tile';

import {
  albumOf,
  ALBUMS,
  albumTracks,
  trackOf,
  type Album,
  type Track,
} from './data';
import {
  deletePlaylist,
  foundAlbums,
  foundTracks,
  go,
  isSearching,
  lengthOf,
  playFrom,
  playingOf,
  playlistOf,
  restorePlaylist,
  toggle,
} from './model';
import { EmptyNote, GlyphSwap } from './parts';
import type { Store } from './store';
import { TrackList } from './track-list';

const PAGE = 'flex flex-col gap-6 p-4 @3xl/page:p-6';

const ALBUM_CARD =
  'group/album flex w-full cursor-pointer flex-col gap-2.5 rounded-xl p-2 text-start outline-none transition-colors duration-150 hover:bg-foreground/[0.04] focus-visible:ring-[3px] focus-visible:ring-ring/25';

type StoreProps = {
  store: Store;
};

function playLabelOf(isSounding: boolean) {
  if (isSounding) {
    return 'Pause';
  }
  return 'Play';
}

type PlayAllProps = StoreProps & {
  tracks: readonly Track[];
};

function PlayAll({ store, tracks }: PlayAllProps) {
  const { player, act } = store;
  const playing = playingOf(player);
  const ids = tracks.map((track) => track.id);
  const isHere = playing !== null && ids.includes(playing.id);
  const isSounding = isHere && player.isPlaying;

  function press() {
    if (isHere) {
      act(toggle);
      return;
    }
    act((current) => playFrom(current, ids, 0));
  }

  return (
    <Button disabled={tracks.length === 0} onClick={press}>
      <GlyphSwap isOn={isSounding} on={<PauseIcon />} off={<PlayIcon />} />
      {playLabelOf(isSounding)}
    </Button>
  );
}

type PageHeadProps = {
  kind: string;
  title: string;
  line: string;
  tracks: readonly Track[];
  cover: React.ReactNode;
  children: React.ReactNode;
};

function PageHead({
  kind,
  title,
  line,
  tracks,
  cover,
  children,
}: PageHeadProps) {
  const count = countOf(tracks.length, 'song');

  return (
    <header className='flex flex-col gap-4 @xl/page:flex-row @xl/page:items-end'>
      {cover}
      <div className='flex min-w-0 flex-col gap-1'>
        <p className='text-muted-foreground text-xs'>{kind}</p>
        <h1 className='text-2xl font-semibold text-balance break-words @3xl/page:text-3xl'>
          {title}
        </h1>
        <p className='text-muted-foreground max-w-md text-[13px]'>{line}</p>
        <p className='text-muted-foreground text-xs tabular-nums'>
          {count}, {lengthOf(tracks)}
        </p>
        <div className='flex flex-wrap items-center gap-2 pt-2'>{children}</div>
      </div>
    </header>
  );
}

type AlbumGridProps = StoreProps & {
  albums: readonly Album[];
};

function AlbumGrid({ store, albums }: AlbumGridProps) {
  const { act } = store;

  function open(id: string) {
    act((player) => go(player, { kind: 'album', id }));
  }

  return (
    <ul className='-mx-2 grid grid-cols-2 gap-1 @2xl/page:grid-cols-3 @4xl/page:grid-cols-4'>
      {albums.map((album) => (
        <li key={album.id}>
          <button
            type='button'
            className={ALBUM_CARD}
            onClick={() => open(album.id)}
          >
            <MeshTile
              seed={album.title}
              className='aspect-square h-auto w-full rounded-lg'
            />
            <span className='flex min-w-0 flex-col'>
              <span className='truncate text-[13px] font-medium'>
                {album.title}
              </span>
              <span className='text-muted-foreground truncate text-xs'>
                {album.artist}, {album.year}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function AlbumPage({ store, id }: StoreProps & { id: string }) {
  const album = albumOf(id);
  const tracks = albumTracks(id);
  const others = ALBUMS.filter((other) => other.id !== id);

  return (
    <div className={PAGE}>
      <PageHead
        kind={`Album, ${album.year}`}
        title={album.title}
        line={`${album.artist}. ${album.blurb}`}
        tracks={tracks}
        cover={<MeshTile seed={album.title} className='size-40 rounded-xl' />}
      >
        <PlayAll store={store} tracks={tracks} />
      </PageHead>
      <TrackList store={store} tracks={tracks} />
      <section className='flex flex-col gap-2'>
        <h2 className='text-sm font-medium'>More from your collection</h2>
        <AlbumGrid store={store} albums={others} />
      </section>
    </div>
  );
}

function PlaylistPage({ store, id }: StoreProps & { id: number }) {
  const { player, act } = store;
  const playlist = playlistOf(player, id);
  if (!playlist) {
    return (
      <EmptyNote
        title='This playlist is gone'
        line='Pick another one in the sidebar.'
        icon={<MusicIcon className='size-4' />}
      />
    );
  }
  const deleted = playlist;
  const tracks = playlist.tracks.map(trackOf);
  const isEmpty = tracks.length === 0;

  function restore() {
    act((current) => restorePlaylist(current, deleted));
  }

  function remove() {
    act((current) => deletePlaylist(current, id));
    toast('Playlist deleted', {
      action: { label: 'Undo', onClick: restore },
    });
  }

  return (
    <div className={PAGE}>
      <PageHead
        kind='Playlist'
        title={playlist.name}
        line='Only you can see this playlist.'
        tracks={tracks}
        cover={<MeshTile seed={playlist.name} className='size-40 rounded-xl' />}
      >
        <PlayAll store={store} tracks={tracks} />
        <Button variant='outline' onClick={remove}>
          <TrashIcon />
          Delete playlist
        </Button>
      </PageHead>
      {isEmpty && (
        <EmptyNote
          title='No songs here yet'
          line='Open the menu of any song and choose Add to playlist.'
          icon={<MusicIcon className='size-4' />}
        />
      )}
      {!isEmpty && (
        <TrackList store={store} tracks={tracks} playlist={id} showsAlbum />
      )}
    </div>
  );
}

function LikedPage({ store }: StoreProps) {
  const tracks = store.player.liked.map(trackOf);
  const isEmpty = tracks.length === 0;

  return (
    <div className={PAGE}>
      <PageHead
        kind='Playlist'
        title='Liked songs'
        line='Every song you gave a heart, newest first.'
        tracks={tracks}
        cover={
          <span className='bg-primary/10 text-primary-ink grid size-40 place-items-center rounded-xl'>
            <HeartIcon className='size-12' fill='currentColor' />
          </span>
        }
      >
        <PlayAll store={store} tracks={tracks} />
      </PageHead>
      {isEmpty && (
        <EmptyNote
          title='No liked songs yet'
          line='Press the heart beside a song to keep it here.'
          icon={<HeartIcon className='size-4' />}
        />
      )}
      {!isEmpty && <TrackList store={store} tracks={tracks} showsAlbum />}
    </div>
  );
}

function SearchPage({ store }: StoreProps) {
  const { player, act } = store;
  const query = player.query.trim();
  const tracks = foundTracks(player);
  const albums = foundAlbums(player);
  const hasTracks = tracks.length > 0;
  const hasAlbums = albums.length > 0;
  const isEmpty = !hasTracks && !hasAlbums;
  if (isEmpty) {
    return (
      <div className='flex flex-col items-center'>
        <EmptyNote
          title='Nothing matches your search'
          line='Try a song, an album or an artist, such as Windfall or Ivo Tarn.'
          icon={<SearchIcon className='size-4' />}
        />
        <Button
          variant='outline'
          size='sm'
          onClick={() => act((current) => ({ ...current, query: '' }))}
        >
          Clear search
        </Button>
      </div>
    );
  }

  return (
    <div className={PAGE}>
      <h1 className='text-lg font-semibold break-words'>Results for {query}</h1>
      {hasAlbums && (
        <section className='flex flex-col gap-2'>
          <h2 className='text-sm font-medium'>
            {countOf(albums.length, 'album')}
          </h2>
          <AlbumGrid store={store} albums={albums} />
        </section>
      )}
      {hasTracks && (
        <section className='flex flex-col gap-2'>
          <h2 className='text-sm font-medium'>
            {countOf(tracks.length, 'song')}
          </h2>
          <TrackList store={store} tracks={tracks} showsAlbum />
        </section>
      )}
    </div>
  );
}

function LibraryPage({ store }: StoreProps) {
  return (
    <div className={PAGE}>
      <h1 className='text-2xl font-semibold'>Albums</h1>
      <AlbumGrid store={store} albums={ALBUMS} />
    </div>
  );
}

function PageBody({ store }: StoreProps) {
  const { player } = store;
  const { page } = player;
  if (isSearching(player)) {
    return <SearchPage store={store} />;
  }
  switch (page.kind) {
    case 'library':
      return <LibraryPage store={store} />;
    case 'album':
      return <AlbumPage store={store} id={page.id} />;
    case 'playlist':
      return <PlaylistPage store={store} id={page.id} />;
    case 'liked':
      return <LikedPage store={store} />;
  }
}

export function PageView({ store }: StoreProps) {
  return (
    <div className='@container/page min-h-0 flex-1 overflow-y-auto'>
      <PageBody store={store} />
    </div>
  );
}
