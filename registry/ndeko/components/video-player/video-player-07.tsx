'use client';

import { useEffect, useState } from 'react';

import {
  CircleCheckIcon,
  RotateCcwIcon,
  ScissorsIcon,
} from '@/registry/ndeko/lib/icons';
import { formatClock, spokenClockOf } from '@/registry/ndeko/lib/media-clock';
import { cn } from '@/registry/ndeko/lib/utils';
import { PlayButton, useMediaPlayer } from '@/registry/ndeko/ui/audio-player';
import { Button } from '@/registry/ndeko/ui/button';
import { shareOf } from '@/registry/ndeko/ui/media-scrubber';
import { Slider } from '@/registry/ndeko/ui/slider';
import { VideoPlayer, VideoStage } from '@/registry/ndeko/ui/video-player';

import { CARD } from './_parts/control-row';
import { Scene } from './_parts/scene';

const DURATION = 48_000;

const FRAME_TIMES = [0, 6_000, 12_000, 18_000, 24_000, 30_000, 36_000, 42_000];

type Cut = {
  start: number;
  end: number;
};

const WHOLE: Cut = { start: 0, end: DURATION };

const FIRST_CUT: Cut = { start: 8_000, end: 30_000 };

const HANDLE_LABELS = ['Start of the clip', 'End of the clip'];

const FRAMES =
  'hairline-ring ring-foreground/10 absolute inset-0 flex overflow-hidden rounded-md';

const SHADE = 'bg-background/75 absolute inset-y-0';

const KEPT =
  'ring-primary pointer-events-none absolute inset-y-0 rounded-md ring-2';

const PLAYHEAD =
  'bg-foreground pointer-events-none absolute -inset-y-1 w-0.5 -translate-x-1/2 rounded-full';

const BARE_SLIDER =
  '[&>div>div]:bg-transparent [&>div>div>div:first-child]:bg-transparent';

const HANDLE = 'h-14 w-2.5 cursor-ew-resize rounded-sm';

const SAVED =
  'text-success-foreground bg-success/10 mt-3 flex items-center gap-2 rounded-md px-3 py-2 text-[13px] transition-opacity duration-200 starting:opacity-0';

function percentOf(time: number) {
  return shareOf(time, DURATION) * 100;
}

function spanStyleOf(start: number, end: number) {
  const left = percentOf(start);
  const right = 100 - percentOf(end);
  return { left: `${left}%`, right: `${right}%` };
}

function cutWordsOf({ start, end }: Cut) {
  const length = formatClock(end - start);
  const from = formatClock(start);
  const to = formatClock(end);
  return `${length} kept, ${from} to ${to}`;
}

function changedEdgeOf(before: Cut, after: Cut) {
  const hasMovedStart = before.start !== after.start;
  if (hasMovedStart) {
    return after.start;
  }
  return after.end;
}

function speakEdge(_formatted: string, value: number) {
  return spokenClockOf(value);
}

export default function VideoPlayer07() {
  const player = useMediaPlayer({
    duration: DURATION,
    position: FIRST_CUT.start,
  });
  const [cut, setCut] = useState(FIRST_CUT);
  const [isSaved, setIsSaved] = useState(false);
  const { isPlaying, position, seek } = player;
  const { start, end } = cut;
  const isBefore = position < start;
  const isPast = position >= end;
  const isOutside = isBefore || isPast;
  const shouldRestart = isPlaying && isOutside;
  const isWhole = start === WHOLE.start && end === WHOLE.end;

  useEffect(() => {
    if (shouldRestart) {
      seek(start);
    }
  }, [seek, shouldRestart, start]);

  function changeCut(values: number | readonly number[]) {
    if (typeof values === 'number') {
      return;
    }
    const next = { start: values[0], end: values[1] };
    setCut(next);
    setIsSaved(false);
    player.pause();
    player.seek(changedEdgeOf(cut, next));
  }

  function keepEverything() {
    setCut(WHOLE);
    setIsSaved(false);
    player.seek(0);
  }

  function trimClip() {
    player.pause();
    setIsSaved(true);
  }

  return (
    <div className={cn(CARD, 'w-full max-w-2xl p-3')}>
      <VideoPlayer player={player} label='Clip to trim' className='rounded-lg'>
        <VideoStage player={player}>
          <Scene kind='city' time={position} />
        </VideoStage>
      </VideoPlayer>
      <div className='relative mx-2 mt-3 h-14'>
        <div className={FRAMES} aria-hidden='true'>
          {FRAME_TIMES.map((time) => (
            <span key={time} className='min-w-0 flex-1'>
              <Scene kind='city' time={time} />
            </span>
          ))}
          <span className={SHADE} style={spanStyleOf(0, start)} />
          <span className={SHADE} style={spanStyleOf(end, DURATION)} />
        </div>
        <span className={KEPT} style={spanStyleOf(start, end)} />
        <span
          className={PLAYHEAD}
          style={{ left: `${percentOf(position)}%` }}
        />
        <div className='absolute inset-0 flex items-center'>
          <Slider
            className={BARE_SLIDER}
            max={DURATION}
            step={500}
            largeStep={5_000}
            minStepsBetweenValues={4}
            value={[start, end]}
            onValueChange={(values) => changeCut(values)}
            thumbLabels={HANDLE_LABELS}
            thumbClassName={HANDLE}
            getAriaValueText={speakEdge}
          />
        </div>
      </div>
      <div className='flex flex-wrap items-center gap-2 pt-3'>
        <PlayButton player={player} variant='ghost' />
        <p className='min-w-40 flex-1 text-[13px] tabular-nums'>
          {cutWordsOf(cut)}
        </p>
        <Button variant='ghost' disabled={isWhole} onClick={keepEverything}>
          <RotateCcwIcon />
          Keep everything
        </Button>
        <Button disabled={isSaved} onClick={trimClip}>
          <ScissorsIcon />
          Trim clip
        </Button>
      </div>
      <div role='status'>
        {isSaved && (
          <p className={SAVED}>
            <CircleCheckIcon className='size-4' />
            Clip trimmed. Move a handle to change it
          </p>
        )}
      </div>
    </div>
  );
}
