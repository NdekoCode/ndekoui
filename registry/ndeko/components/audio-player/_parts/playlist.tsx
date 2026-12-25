'use client';

import { useEffect, useEffectEvent, useState } from 'react';

import { SkipBackIcon, SkipForwardIcon } from '@/registry/ndeko/lib/icons';
import { PlayButton, useMediaPlayer } from '@/registry/ndeko/ui/audio-player';
import { Button } from '@/registry/ndeko/ui/button';

import { optionsOf, type Track } from './tracks';

const RESTART_AFTER = 3_000;

function neighbourIn(order: readonly Track[], current: Track, offset: number) {
  const index = order.findIndex((track) => track.id === current.id);
  if (index === -1) {
    return undefined;
  }
  return order[index + offset];
}

// NOTE: plays the tracks one after the other, starting the next when one ends.
function usePlaylist(tracks: readonly Track[], first: Track) {
  const player = useMediaPlayer(optionsOf(first));
  const [order, setOrder] = useState(tracks);
  const [track, setTrack] = useState(first);
  const { hasEnded } = player;

  function start(next: Track) {
    setTrack(next);
    player.load(optionsOf(next));
    player.play();
  }

  function pick(next: Track) {
    if (next.id === track.id) {
      player.toggle();
      return;
    }
    start(next);
  }

  function hasNeighbour(offset: number) {
    return neighbourIn(order, track, offset) !== undefined;
  }

  function step(offset: number) {
    const next = neighbourIn(order, track, offset);
    if (next) {
      start(next);
    }
  }

  function goBack() {
    const { position } = player.peek();
    const isWellIn = position > RESTART_AFTER;
    const isFirst = !hasNeighbour(-1);
    const shouldRestart = isWellIn || isFirst;
    if (shouldRestart) {
      player.seek(0);
      return;
    }
    step(-1);
  }

  const playNext = useEffectEvent(() => step(1));

  useEffect(() => {
    if (hasEnded) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- The end of a track comes from the media element, and the next one starts from it.
      playNext();
    }
  }, [hasEnded]);

  return { goBack, hasNeighbour, order, pick, player, setOrder, step, track };
}

type Playlist = ReturnType<typeof usePlaylist>;

type TransportProps = {
  playlist: Playlist;
};

function Transport({ playlist }: TransportProps) {
  const isLast = !playlist.hasNeighbour(1);

  return (
    <div className='flex items-center justify-center gap-1.5'>
      <Button
        variant='ghost'
        size='icon'
        aria-label='Previous track'
        title='Previous track'
        onClick={playlist.goBack}
      >
        <SkipBackIcon />
      </Button>
      <PlayButton player={playlist.player} />
      <Button
        variant='ghost'
        size='icon'
        disabled={isLast}
        aria-label='Next track'
        title='Next track'
        onClick={() => playlist.step(1)}
      >
        <SkipForwardIcon />
      </Button>
    </div>
  );
}

export { Transport, usePlaylist, type Playlist };
