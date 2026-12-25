'use client';

import { useEffect, useRef } from 'react';

import type { Track } from './data';
import { heardVolumeOf, playingOf } from './model';
import type { Store } from './store';

const FULL_VOLUME = 100;

const SONGS = [
  '/audio/harbour-light.m4a',
  '/audio/low-tide.m4a',
  '/audio/paper-lanterns.m4a',
  '/audio/orchard-in-march.m4a',
  '/audio/salt-road.m4a',
  '/audio/seven-chimneys.m4a',
];

function songOf(track: Track | null) {
  if (!track) {
    return undefined;
  }
  return SONGS[track.id % SONGS.length];
}

function place(audio: HTMLAudioElement | null, elapsed: number) {
  if (!audio) {
    return;
  }
  if (Number.isFinite(audio.duration)) {
    audio.currentTime = elapsed % audio.duration;
  }
}

function ignore() {}

function follow(audio: HTMLAudioElement | null, isPlaying: boolean) {
  if (!audio) {
    return;
  }
  if (isPlaying) {
    // NOTE: the browser may refuse the sound, or a new song may cut the start of this one.
    audio.play().catch(ignore);
    return;
  }
  audio.pause();
}

type SoundProps = {
  store: Store;
};

export function Sound({ store }: SoundProps) {
  const { player } = store;
  const { elapsed, isPlaying, jumps } = player;
  const audioRef = useRef<HTMLAudioElement>(null);
  const elapsedRef = useRef(elapsed);
  const song = songOf(playingOf(player));
  const volume = heardVolumeOf(player) / FULL_VOLUME;

  useEffect(() => {
    elapsedRef.current = elapsed;
  }, [elapsed]);

  useEffect(() => {
    place(audioRef.current, elapsedRef.current);
  }, [jumps]);

  useEffect(() => {
    follow(audioRef.current, isPlaying);
  }, [isPlaying]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  function settle(event: React.SyntheticEvent<HTMLAudioElement>) {
    place(event.currentTarget, elapsed);
    follow(event.currentTarget, isPlaying);
  }

  return (
    <audio
      ref={audioRef}
      data-music-sound='true'
      src={song}
      loop
      preload='metadata'
      onLoadedMetadata={settle}
      className='hidden'
    />
  );
}
