import {
  albumOf,
  ALBUMS,
  albumTracks,
  FIRST_LIKED,
  FIRST_PLAYLISTS,
  trackOf,
  TRACKS,
  type Album,
  type Track,
} from './data';

const RESTART_AFTER = 3;

const LONGEST_NAME = 40;

export type Page =
  | { kind: 'library' }
  | { kind: 'album'; id: string }
  | { kind: 'playlist'; id: number }
  | { kind: 'liked' };

export type Panel = 'queue' | 'lyrics';

export type Repeat = 'off' | 'all' | 'one';

export type QueueEntry = {
  key: number;
  track: number;
};

export type Playlist = {
  id: number;
  name: string;
  tracks: readonly number[];
};

export type Player = {
  page: Page;
  query: string;
  playlists: readonly Playlist[];
  liked: readonly number[];
  queue: readonly QueueEntry[];
  current: number;
  elapsed: number;
  jumps: number;
  isPlaying: boolean;
  volume: number;
  isMuted: boolean;
  isShuffled: boolean;
  repeat: Repeat;
  panel: Panel | null;
  isNavOpen: boolean;
  message: string;
  nextKey: number;
  nextPlaylist: number;
};

export const LIBRARY: Page = { kind: 'library' };

export const LIKED: Page = { kind: 'liked' };

function clampedTo(value: number, max: number) {
  const raised = Math.max(value, 0);
  return Math.min(raised, max);
}

export function clockOf(seconds: number) {
  const whole = Math.floor(Math.max(seconds, 0));
  const minutes = Math.floor(whole / 60);
  const rest = String(whole % 60).padStart(2, '0');
  return `${minutes}:${rest}`;
}

export function lengthOf(tracks: readonly Track[]) {
  let seconds = 0;
  for (const track of tracks) {
    seconds += track.seconds;
  }
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  if (hours === 0) {
    return `${minutes} min`;
  }
  const rest = minutes % 60;
  return `${hours} h ${rest} min`;
}

function shuffleRankOf(entry: QueueEntry) {
  const mixed = Math.imul(entry.key, 2_654_435_761);
  return mixed >>> 9;
}

function contains(text: string, query: string) {
  return text.toLowerCase().includes(query);
}

function trackMatches(track: Track, query: string) {
  const album = albumOf(track.album);
  const isInTitle = contains(track.title, query);
  const isInArtist = contains(album.artist, query);
  const isInAlbum = contains(album.title, query);
  return isInTitle || isInArtist || isInAlbum;
}

function albumMatches(album: Album, query: string) {
  const isInTitle = contains(album.title, query);
  const isInArtist = contains(album.artist, query);
  return isInTitle || isInArtist;
}

export function firstPlayer(): Player {
  const playlists = FIRST_PLAYLISTS.map((playlist, index) => ({
    id: index + 1,
    name: playlist.name,
    tracks: playlist.tracks,
  }));
  const queue = albumTracks('harbour').map((track, index) => ({
    key: index + 1,
    track: track.id,
  }));
  return {
    page: { kind: 'album', id: 'harbour' },
    query: '',
    playlists,
    liked: FIRST_LIKED,
    queue,
    current: 2,
    elapsed: 57,
    jumps: 0,
    isPlaying: false,
    volume: 70,
    isMuted: false,
    isShuffled: false,
    repeat: 'off',
    panel: 'queue',
    isNavOpen: false,
    message: '',
    nextKey: 100,
    nextPlaylist: 100,
  };
}

export function isSamePage(one: Page, other: Page) {
  if (one.kind === 'album' && other.kind === 'album') {
    return one.id === other.id;
  }
  if (one.kind === 'playlist' && other.kind === 'playlist') {
    return one.id === other.id;
  }
  return one.kind === other.kind;
}

function indexOf(player: Player) {
  const found = player.queue.findIndex((entry) => entry.key === player.current);
  return Math.max(found, 0);
}

export function playingOf(player: Player): Track | null {
  const entry = player.queue.at(indexOf(player));
  if (!entry) {
    return null;
  }
  return trackOf(entry.track);
}

export function isCurrentTrack(player: Player, id: number) {
  return playingOf(player)?.id === id;
}

export function upcomingOf(player: Player) {
  const after = indexOf(player) + 1;
  return player.queue.slice(after);
}

export function isLiked(player: Player, id: number) {
  return player.liked.includes(id);
}

export function isSearching(player: Player) {
  return player.query.trim() !== '';
}

export function foundTracks(player: Player) {
  const query = player.query.trim().toLowerCase();
  return TRACKS.filter((track) => trackMatches(track, query));
}

export function foundAlbums(player: Player) {
  const query = player.query.trim().toLowerCase();
  return ALBUMS.filter((album) => albumMatches(album, query));
}

export function playlistOf(player: Player, id: number) {
  return player.playlists.find((playlist) => playlist.id === id);
}

// NOTE: -1 when the song has no lyrics.
export function lyricIndexOf(player: Player, track: Track) {
  const now = Math.floor(player.elapsed);
  return track.lyrics.findLastIndex((line) => line.at <= now);
}

export function heardVolumeOf(player: Player) {
  if (player.isMuted) {
    return 0;
  }
  return player.volume;
}

function announced(player: Player): Player {
  const track = playingOf(player);
  if (!track) {
    return player;
  }
  const { artist } = albumOf(track.album);
  return { ...player, message: `Playing ${track.title} by ${artist}` };
}

function jumpTo(player: Player, seconds: number): Player {
  return { ...player, elapsed: seconds, jumps: player.jumps + 1 };
}

function start(player: Player, key: number): Player {
  const moved = jumpTo({ ...player, current: key }, 0);
  return announced(moved);
}

export function go(player: Player, page: Page): Player {
  return { ...player, page, query: '', isNavOpen: false };
}

function orderUpcoming(player: Player): Player {
  const after = indexOf(player) + 1;
  const heard = player.queue.slice(0, after);
  const upcoming = player.queue.slice(after);
  if (player.isShuffled) {
    upcoming.sort((one, other) => shuffleRankOf(one) - shuffleRankOf(other));
  } else {
    upcoming.sort((one, other) => one.key - other.key);
  }
  return { ...player, queue: [...heard, ...upcoming] };
}

export function playFrom(
  player: Player,
  tracks: readonly number[],
  index: number
): Player {
  const queue = tracks.map((track, place) => ({
    key: player.nextKey + place,
    track,
  }));
  const first = queue.at(index);
  if (!first) {
    return player;
  }
  const filled = {
    ...player,
    queue,
    nextKey: player.nextKey + queue.length,
    isPlaying: true,
  };
  const started = start(filled, first.key);
  if (started.isShuffled) {
    return orderUpcoming(started);
  }
  return started;
}

export function toggle(player: Player): Player {
  const hasTrack = playingOf(player) !== null;
  return { ...player, isPlaying: hasTrack && !player.isPlaying };
}

export function toggleShuffle(player: Player): Player {
  return orderUpcoming({ ...player, isShuffled: !player.isShuffled });
}

const NEXT_REPEAT: Record<Repeat, Repeat> = {
  off: 'all',
  all: 'one',
  one: 'off',
};

export function cycleRepeat(player: Player): Player {
  return { ...player, repeat: NEXT_REPEAT[player.repeat] };
}

export function next(player: Player): Player {
  const following = player.queue.at(indexOf(player) + 1);
  if (following) {
    return start(player, following.key);
  }
  const isLooping = player.repeat !== 'off';
  const ended = { ...player, isPlaying: isLooping && player.isPlaying };
  const first = player.queue.at(0);
  if (!first) {
    return ended;
  }
  return start(ended, first.key);
}

export function previous(player: Player): Player {
  const index = indexOf(player);
  const isUnderWay = player.elapsed > RESTART_AFTER;
  const restarts = isUnderWay || index === 0;
  if (restarts) {
    return jumpTo(player, 0);
  }
  return start(player, player.queue[index - 1].key);
}

export function seek(player: Player, seconds: number): Player {
  const track = playingOf(player);
  if (!track) {
    return player;
  }
  return jumpTo(player, clampedTo(seconds, track.seconds));
}

export function tick(player: Player, seconds: number): Player {
  const track = playingOf(player);
  if (!track) {
    return player;
  }
  const elapsed = player.elapsed + seconds;
  const moved = { ...player, elapsed };
  const hasEnded = elapsed >= track.seconds;
  if (!hasEnded) {
    return moved;
  }
  if (player.repeat === 'one') {
    return jumpTo(moved, 0);
  }
  return next(moved);
}

export function setVolume(player: Player, volume: number): Player {
  return { ...player, volume: clampedTo(volume, 100), isMuted: false };
}

export function toggleMute(player: Player): Player {
  return { ...player, isMuted: !player.isMuted };
}

export function toggleLike(player: Player, id: number): Player {
  if (isLiked(player, id)) {
    const liked = player.liked.filter((kept) => kept !== id);
    return { ...player, liked };
  }
  return { ...player, liked: [id, ...player.liked] };
}

function insertEntry(player: Player, track: number, place: number): Player {
  const entry = { key: player.nextKey, track };
  const queue = player.queue.toSpliced(place, 0, entry);
  return { ...player, queue, nextKey: player.nextKey + 1 };
}

export function queueNext(player: Player, track: number) {
  return insertEntry(player, track, indexOf(player) + 1);
}

export function queueLast(player: Player, track: number) {
  return insertEntry(player, track, player.queue.length);
}

export function playEntry(player: Player, key: number) {
  return start({ ...player, isPlaying: true }, key);
}

export function removeEntry(player: Player, key: number): Player {
  const queue = player.queue.filter((entry) => entry.key !== key);
  return { ...player, queue };
}

export function moveEntry(player: Player, key: number, step: -1 | 1): Player {
  const first = indexOf(player) + 1;
  const from = player.queue.findIndex((entry) => entry.key === key);
  if (from === -1) {
    return player;
  }
  const to = from + step;
  const isInQueue = to >= first && to < player.queue.length;
  if (!isInQueue) {
    return player;
  }
  const queue = [...player.queue];
  queue[from] = player.queue[to];
  queue[to] = player.queue[from];
  return { ...player, queue };
}

export function clearUpcoming(player: Player): Player {
  const after = indexOf(player) + 1;
  return { ...player, queue: player.queue.slice(0, after) };
}

export function nameProblemOf(player: Player, name: string) {
  const trimmed = name.trim();
  if (trimmed === '') {
    return 'Give the playlist a name';
  }
  const letters = Array.from(trimmed);
  if (letters.length > LONGEST_NAME) {
    return 'Keep the name under 40 characters';
  }
  const lowered = trimmed.toLowerCase();
  const isTaken = player.playlists.some(
    (playlist) => playlist.name.toLowerCase() === lowered
  );
  if (isTaken) {
    return 'You already have a playlist with this name';
  }
  return null;
}

export function createPlaylist(player: Player, name: string): Player {
  const id = player.nextPlaylist;
  const playlist = { id, name: name.trim(), tracks: [] };
  const created = {
    ...player,
    playlists: [...player.playlists, playlist],
    nextPlaylist: id + 1,
  };
  return go(created, { kind: 'playlist', id });
}

export function deletePlaylist(player: Player, id: number): Player {
  const playlists = player.playlists.filter((playlist) => playlist.id !== id);
  return go({ ...player, playlists }, LIBRARY);
}

export function restorePlaylist(player: Player, playlist: Playlist): Player {
  const playlists = [...player.playlists, playlist];
  playlists.sort((one, other) => one.id - other.id);
  return go({ ...player, playlists }, { kind: 'playlist', id: playlist.id });
}

function withPlaylistTracks(
  player: Player,
  id: number,
  change: (tracks: readonly number[]) => readonly number[]
): Player {
  const playlists = player.playlists.map((playlist) => {
    if (playlist.id !== id) {
      return playlist;
    }
    return { ...playlist, tracks: change(playlist.tracks) };
  });
  return { ...player, playlists };
}

export function addToPlaylist(player: Player, id: number, track: number) {
  return withPlaylistTracks(player, id, (tracks) => {
    if (tracks.includes(track)) {
      return tracks;
    }
    return [...tracks, track];
  });
}

export function removeFromPlaylist(player: Player, id: number, track: number) {
  return withPlaylistTracks(player, id, (tracks) =>
    tracks.filter((kept) => kept !== track)
  );
}

export function togglePanel(player: Player, panel: Panel): Player {
  if (player.panel === panel) {
    return { ...player, panel: null };
  }
  return { ...player, panel };
}
