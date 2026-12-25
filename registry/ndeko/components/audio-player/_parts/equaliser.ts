'use client';

import { useEffect, useRef } from 'react';

const SMOOTHING_S = 0.03;

const BAND_WIDTH = 0.9;

type Board = {
  context: AudioContext;
  preamp: GainNode;
  filters: BiquadFilterNode[];
};

function filterKindOf(index: number, count: number): BiquadFilterType {
  if (index === 0) {
    return 'lowshelf';
  }
  if (index === count - 1) {
    return 'highshelf';
  }
  return 'peaking';
}

function buildBoard(
  media: HTMLMediaElement,
  frequencies: readonly number[]
): Board {
  const context = new AudioContext();
  const source = context.createMediaElementSource(media);
  const preamp = context.createGain();
  const filters: BiquadFilterNode[] = [];
  let previous: AudioNode = preamp;
  source.connect(preamp);
  frequencies.forEach((frequency, index) => {
    const filter = context.createBiquadFilter();
    filter.type = filterKindOf(index, frequencies.length);
    filter.frequency.value = frequency;
    filter.Q.value = BAND_WIDTH;
    previous.connect(filter);
    previous = filter;
    filters.push(filter);
  });
  previous.connect(context.destination);
  void context.resume();
  return { context, preamp, filters };
}

function tuneBoard(board: Board, gains: readonly number[]) {
  const { context, preamp, filters } = board;
  const highest = Math.max(0, ...gains);
  const headroom = 10 ** (-highest / 20);
  preamp.gain.setTargetAtTime(headroom, context.currentTime, SMOOTHING_S);
  filters.forEach((filter, index) => {
    const gain = gains[index];
    filter.gain.setTargetAtTime(gain, context.currentTime, SMOOTHING_S);
  });
}

type EqualiserOptions = {
  isPlaying: boolean;
  frequencies: readonly number[];
  // NOTE: in decibels, one for each frequency. Keep the same array while nothing changes.
  gains: readonly number[];
};

// NOTE: filters the sound of the audio element inside the element that takes the ref.
export function useEqualiser({
  isPlaying,
  frequencies,
  gains,
}: EqualiserOptions) {
  const rootRef = useRef<HTMLDivElement>(null);
  const boardRef = useRef<Board>(undefined);

  // NOTE: the browser only lets sound through after a press, so the filters wait for playback.
  useEffect(() => {
    const media = rootRef.current?.querySelector('audio');
    const isBuilt = boardRef.current !== undefined;
    const canBuild = isPlaying && !isBuilt;
    if (canBuild && media) {
      boardRef.current = buildBoard(media, frequencies);
    }
    if (boardRef.current) {
      tuneBoard(boardRef.current, gains);
    }
  }, [isPlaying, frequencies, gains]);

  useEffect(() => {
    return () => {
      void boardRef.current?.context.close();
      boardRef.current = undefined;
    };
  }, []);

  return rootRef;
}
