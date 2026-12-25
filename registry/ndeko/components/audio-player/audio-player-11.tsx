'use client';

import { useEffect, useEffectEvent, useState } from 'react';

import { CheckIcon, MoonIcon } from '@/registry/ndeko/lib/icons';
import { formatClock } from '@/registry/ndeko/lib/media-clock';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  AudioPlayer,
  MediaClock,
  MediaControls,
  MediaSeekBar,
  PlayButton,
  useMediaPlayer,
  type MediaPlayer,
} from '@/registry/ndeko/ui/audio-player';
import { Button } from '@/registry/ndeko/ui/button';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/registry/ndeko/ui/popover';

import { CoverArt } from './_parts/cover-art';
import { CARD, optionsOf, SEVEN_CHIMNEYS, TrackLabel } from './_parts/tracks';

const SECOND = 1_000;

const MINUTE = 60_000;

const FADE = 20_000;

const FULL_VOLUME = 100;

const EXTENSION = 15 * MINUTE;

const OPTION =
  'focus-visible:ring-ring/25 hover:bg-foreground/[0.05] flex h-8 w-full items-center justify-between rounded-md px-2 text-[13px] outline-none focus-visible:ring-[3px]';

const ASLEEP =
  'bg-foreground/[0.04] mt-2 flex items-center justify-between gap-2 rounded-md py-1.5 ps-3 pe-1.5 text-[13px] transition-opacity duration-200 starting:opacity-0';

// NOTE: a number is a time to wait, in milliseconds.
type Sleep = 'off' | 'track-end' | number;

type Choice = {
  sleep: Sleep;
  label: string;
};

const CHOICES: readonly Choice[] = [
  { sleep: 'off', label: 'Off' },
  { sleep: MINUTE, label: '1 minute' },
  { sleep: 15 * MINUTE, label: '15 minutes' },
  { sleep: 30 * MINUTE, label: '30 minutes' },
  { sleep: 60 * MINUTE, label: '1 hour' },
  { sleep: 'track-end', label: 'End of this track' },
];

function startingTimeOf(sleep: Sleep) {
  if (typeof sleep === 'number') {
    return sleep;
  }
  return 0;
}

function fadedVolumeOf(left: number) {
  const share = Math.min(1, left / FADE);
  return share * FULL_VOLUME;
}

function timerTextOf(sleep: Sleep, left: number, trackLeft: number) {
  if (sleep === 'off') {
    return 'Sleep timer';
  }
  if (sleep === 'track-end') {
    return formatClock(trackLeft);
  }
  return formatClock(left);
}

function timerLabelOf(sleep: Sleep, text: string) {
  if (sleep === 'off') {
    return text;
  }
  return `Sleep timer, ${text}`;
}

function useSleepTimer(player: MediaPlayer) {
  const { hasEnded, isPlaying, setLooping } = player;
  const [sleep, setSleep] = useState<Sleep>('off');
  const [left, setLeft] = useState(0);
  const [hasSlept, setHasSlept] = useState(false);
  const waitsForEnd = sleep === 'track-end';
  const isTrackOver = hasEnded && waitsForEnd;
  const isCounting = isPlaying && typeof sleep === 'number';

  if (isTrackOver) {
    setSleep('off');
    setHasSlept(true);
  }

  useEffect(() => {
    setLooping(!waitsForEnd);
  }, [setLooping, waitsForEnd]);

  function choose(next: Sleep) {
    setSleep(next);
    setLeft(startingTimeOf(next));
    setHasSlept(false);
    player.setVolume(FULL_VOLUME);
  }

  function extend() {
    choose(EXTENSION);
    player.play();
  }

  const countDown = useEffectEvent(() => {
    const next = left - SECOND;
    if (next <= 0) {
      choose('off');
      player.pause();
      setHasSlept(true);
      return;
    }
    setLeft(next);
    if (next <= FADE) {
      player.setVolume(fadedVolumeOf(next));
    }
  });

  useEffect(() => {
    if (!isCounting) {
      return;
    }
    const timer = setInterval(() => countDown(), SECOND);
    return () => clearInterval(timer);
  }, [isCounting]);

  return { choose, extend, isAsleep: hasSlept && !isPlaying, left, sleep };
}

type SleepChoicesProps = {
  chosen: Sleep;
  onChoose: (sleep: Sleep) => void;
};

function SleepChoices({ chosen, onChoose }: SleepChoicesProps) {
  return CHOICES.map(({ sleep, label }) => {
    const isChosen = sleep === chosen;
    return (
      <button
        key={label}
        type='button'
        className={OPTION}
        aria-pressed={isChosen}
        onClick={() => onChoose(sleep)}
      >
        {label}
        {isChosen && <CheckIcon className='size-4' />}
      </button>
    );
  });
}

function announcementOf(isAsleep: boolean) {
  if (isAsleep) {
    return 'Paused by the sleep timer';
  }
  return '';
}

export default function AudioPlayer11() {
  const player = useMediaPlayer(optionsOf(SEVEN_CHIMNEYS));
  const { choose, extend, isAsleep, left, sleep } = useSleepTimer(player);
  const [isOpen, setIsOpen] = useState(false);
  const trackLeft = player.duration - player.position;
  const timerText = timerTextOf(sleep, left, trackLeft);

  function chooseAndClose(next: Sleep) {
    choose(next);
    setIsOpen(false);
  }

  return (
    <div className={cn(CARD, 'w-full max-w-sm p-3')}>
      <LiveRegion message={announcementOf(isAsleep)} />
      <AudioPlayer
        player={player}
        label='Seven chimneys by Tomas Verrill'
        className='rounded-lg'
      >
        <MediaControls className='flex flex-col gap-2'>
          <div className='flex items-center gap-3'>
            <CoverArt cover={SEVEN_CHIMNEYS.cover} className='size-12' />
            <TrackLabel track={SEVEN_CHIMNEYS} className='flex-1' />
            <PlayButton player={player} />
          </div>
          <MediaSeekBar player={player} label='Seek in Seven chimneys' />
        </MediaControls>
      </AudioPlayer>
      <div className='mt-1 flex items-center justify-between'>
        <MediaClock player={player} />
        <Popover open={isOpen} onOpenChange={(next) => setIsOpen(next)}>
          <PopoverTrigger
            render={
              <Button
                variant='ghost'
                size='sm'
                className='rounded-md tabular-nums'
                aria-label={timerLabelOf(sleep, timerText)}
              />
            }
          >
            <MoonIcon />
            {timerText}
          </PopoverTrigger>
          <PopoverContent align='end' className='w-48 p-1'>
            <SleepChoices chosen={sleep} onChoose={chooseAndClose} />
          </PopoverContent>
        </Popover>
      </div>
      {isAsleep && (
        <div className={ASLEEP}>
          Paused by the sleep timer
          <Button
            variant='outline'
            size='sm'
            className='rounded-md'
            onClick={extend}
          >
            Play 15 more minutes
          </Button>
        </div>
      )}
    </div>
  );
}
