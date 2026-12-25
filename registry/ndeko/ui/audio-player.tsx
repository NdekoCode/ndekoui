'use client';

import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';

import {
  Backward10Icon,
  CircleAlertIcon,
  Forward10Icon,
  LoaderCircleIcon,
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
  Volume1Icon,
  Volume2Icon,
  VolumeXIcon,
} from '@/registry/ndeko/lib/icons';
import { formatClock } from '@/registry/ndeko/lib/media-clock';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button, type ButtonProps } from '@/registry/ndeko/ui/button';
import { Swap } from '@/registry/ndeko/ui/chat-motion';
import {
  MediaScrubber,
  type MediaScrubberProps,
} from '@/registry/ndeko/ui/media-scrubber';
import { Slider } from '@/registry/ndeko/ui/slider';

const TICK_MS = 100;

const BUFFER_PACE = 8;

const FIRST_BUFFER = 0.2;

const ARROW_STEP = 5_000;

const SKIP_STEP = 10_000;

const VOLUME_STEP = 5;

const FULL_VOLUME = 100;

const LOW_VOLUME = 50;

const SPEEDS: readonly number[] = [1, 1.25, 1.5, 2, 0.5, 0.75];

const FRAME =
  'focus-visible:ring-ring/25 relative outline-none focus-visible:ring-[3px]';

const CLOCK = 'text-muted-foreground text-xs whitespace-nowrap tabular-nums';

const SPEED = 'min-w-11 rounded-md px-1.5 tabular-nums';

const FAILURE =
  'bg-destructive/10 text-destructive-ink flex flex-wrap items-center gap-2 rounded-md px-2.5 py-1.5 text-xs transition-opacity duration-200 starting:opacity-0 [&_svg]:size-3.5';

const MEDIA_EVENTS = [
  'loadstart',
  'loadedmetadata',
  'durationchange',
  'progress',
  'timeupdate',
  'play',
  'playing',
  'pause',
  'waiting',
  'seeked',
  'ended',
  'volumechange',
  'ratechange',
  'error',
  'enterpictureinpicture',
  'leavepictureinpicture',
  'fullscreenchange',
];

const OWN_MEDIA = 'audio, video:not([data-scene])';

const EVERY_MEDIA =
  '[data-slot=media-frame] audio, [data-slot=media-frame] video:not([data-scene])';

// NOTE: every time is in milliseconds. Without a `src`, playback is simulated over `duration`.
type MediaOptions = {
  src?: string;
  duration?: number;
  position?: number;
  // NOTE: when the file cannot be played, go on without sound instead of failing.
  canBeSilent?: boolean;
};

type PlayState = 'waiting' | 'playing' | 'paused' | 'ended';

type MediaState = {
  source: string | undefined;
  position: number;
  duration: number;
  buffered: number;
  volume: number;
  speed: number;
  isPlaying: boolean;
  hasEnded: boolean;
  isMuted: boolean;
  isLooping: boolean;
  isWaiting: boolean;
  hasFailed: boolean;
  isFullscreen: boolean;
  isInPicture: boolean;
};

function ignoreRefusal() {}

function startMedia(media: HTMLMediaElement | null) {
  media?.play().catch(ignoreRefusal);
}

function pauseOthers(own: HTMLMediaElement | null) {
  const everyMedia = document.querySelectorAll<HTMLMediaElement>(EVERY_MEDIA);
  for (const media of everyMedia) {
    if (media !== own) {
      media.pause();
    }
  }
}

function bufferedOf(media: HTMLMediaElement) {
  const count = media.buffered.length;
  if (count === 0) {
    return 0;
  }
  const seconds = media.buffered.end(count - 1);
  return seconds * 1000;
}

function hasOpened(media: HTMLMediaElement) {
  return media.readyState >= HTMLMediaElement.HAVE_METADATA;
}

function readingOf(media: HTMLMediaElement) {
  const isRunning = !media.paused;
  const lacksData = media.readyState < HTMLMediaElement.HAVE_FUTURE_DATA;
  const reading: Partial<MediaState> = {
    buffered: bufferedOf(media),
    volume: media.volume * FULL_VOLUME,
    speed: media.playbackRate,
    isPlaying: isRunning && !media.ended,
    hasEnded: media.ended,
    isMuted: media.muted,
    isWaiting: isRunning && lacksData,
    hasFailed: media.error !== null,
    isInPicture: document.pictureInPictureElement === media,
  };
  if (hasOpened(media)) {
    reading.position = media.currentTime * 1000;
  }
  const hasLength = Number.isFinite(media.duration) && media.duration > 0;
  if (hasLength) {
    reading.duration = media.duration * 1000;
  }
  return reading;
}

function loadedStateOf(options: MediaOptions) {
  const { src, duration = 0, position = 0 } = options;
  const firstBuffer = duration * FIRST_BUFFER;
  return {
    source: src,
    position,
    duration,
    buffered: Math.max(firstBuffer, position),
    hasEnded: false,
    isWaiting: false,
    hasFailed: false,
  };
}

function hasCommandKey(event: React.KeyboardEvent) {
  const hasModifier = event.ctrlKey || event.metaKey;
  return hasModifier || event.altKey;
}

// NOTE: holds the playback outside React, so a command always sees what the command before it wrote.
function createMediaStore(options: MediaOptions) {
  let state: MediaState = {
    ...loadedStateOf(options),
    volume: FULL_VOLUME,
    speed: 1,
    isPlaying: false,
    isMuted: false,
    isLooping: false,
    isFullscreen: false,
    isInPicture: false,
  };
  let canBeSilent = options.canBeSilent ?? false;
  let root: HTMLElement | null = null;
  let wantsPlay = false;
  let startAt = 0;
  const listeners = new Set<() => void>();

  function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }

  function peek() {
    return state;
  }

  function write(patch: Partial<MediaState>) {
    const next = { ...state, ...patch };
    const keys = Object.keys(patch) as (keyof MediaState)[];
    const hasChanged = keys.some((key) => next[key] !== state[key]);
    if (!hasChanged) {
      return;
    }
    state = next;
    listeners.forEach((listener) => listener());
  }

  function mediaOf() {
    return root?.querySelector<HTMLMediaElement>(OWN_MEDIA) ?? null;
  }

  function applySettings(media: HTMLMediaElement) {
    media.volume = state.volume / FULL_VOLUME;
    media.muted = state.isMuted;
    media.loop = state.isLooping;
    media.defaultPlaybackRate = state.speed;
    media.playbackRate = state.speed;
  }

  function applyStart(media: HTMLMediaElement) {
    const shouldMove = startAt > 0 && hasOpened(media);
    if (!shouldMove) {
      return;
    }
    media.currentTime = startAt / 1000;
    startAt = 0;
  }

  function moveMedia(target: number) {
    const media = mediaOf();
    const isReady = media !== null && hasOpened(media);
    if (!isReady) {
      startAt = target;
      return;
    }
    media.currentTime = target / 1000;
  }

  function report() {
    const isFullscreen = root !== null && document.fullscreenElement === root;
    const media = mediaOf();
    if (!media) {
      write({ isFullscreen });
      return;
    }
    const reading = readingOf(media);
    const goesSilent = reading.hasFailed && canBeSilent;
    if (goesSilent) {
      write({
        isFullscreen,
        isPlaying: reading.isPlaying,
        isWaiting: false,
        source: undefined,
      });
      return;
    }
    write({ ...reading, isFullscreen });
  }

  function handleMediaEvent(event: Event) {
    const media = mediaOf();
    if (media && event.type === 'loadstart') {
      applySettings(media);
      if (wantsPlay) {
        startMedia(media);
      }
    }
    if (media && event.type === 'loadedmetadata') {
      applyStart(media);
    }
    if (event.type === 'play') {
      pauseOthers(media);
    }
    report();
  }

  function attach(element: HTMLElement) {
    const controller = new AbortController();
    const { signal } = controller;
    root = element;
    startAt = state.position;
    // NOTE: media events do not bubble, so the frame listens while they go down.
    for (const name of MEDIA_EVENTS) {
      element.addEventListener(name, handleMediaEvent, {
        capture: true,
        signal,
      });
    }
    // NOTE: a page rendered on the server can load or fail before this runs.
    const media = mediaOf();
    if (media) {
      applySettings(media);
      applyStart(media);
    }
    report();
    return () => {
      controller.abort();
      root = null;
    };
  }

  function seek(target: number) {
    const capped = Math.min(target, state.duration);
    const next = Math.max(0, capped);
    write({ position: next, hasEnded: false });
    if (state.source === undefined) {
      write({ buffered: Math.max(state.buffered, next) });
    }
    moveMedia(next);
  }

  function skip(distance: number) {
    seek(state.position + distance);
  }

  function play() {
    if (state.hasEnded) {
      seek(0);
    }
    wantsPlay = true;
    startMedia(mediaOf());
    if (state.source === undefined) {
      write({ isPlaying: true });
    }
  }

  function pause() {
    wantsPlay = false;
    mediaOf()?.pause();
    if (state.source === undefined) {
      write({ isPlaying: false });
    }
  }

  function toggle() {
    if (state.isPlaying) {
      pause();
      return;
    }
    play();
  }

  function applyToMedia() {
    const media = mediaOf();
    if (media) {
      applySettings(media);
    }
  }

  function setVolume(next: number) {
    const capped = Math.min(FULL_VOLUME, next);
    const volume = Math.max(0, capped);
    write({ volume, isMuted: false });
    applyToMedia();
  }

  function setMuted(isMuted: boolean) {
    write({ isMuted });
    applyToMedia();
  }

  function toggleMute() {
    setMuted(!state.isMuted);
  }

  function setSpeed(speed: number) {
    write({ speed });
    applyToMedia();
  }

  function setLooping(isLooping: boolean) {
    write({ isLooping });
    applyToMedia();
  }

  function toggleFullscreen() {
    const isFullscreen = root !== null && document.fullscreenElement === root;
    if (isFullscreen) {
      document.exitFullscreen().catch(ignoreRefusal);
      return;
    }
    root?.requestFullscreen?.().catch(ignoreRefusal);
  }

  function togglePicture() {
    if (document.pictureInPictureElement) {
      document.exitPictureInPicture().catch(ignoreRefusal);
      return;
    }
    const media = mediaOf();
    if (media instanceof HTMLVideoElement) {
      media.requestPictureInPicture?.().catch(ignoreRefusal);
    }
  }

  function reload() {
    write({ hasFailed: false });
    mediaOf()?.load();
  }

  function load(next: MediaOptions) {
    const loaded = loadedStateOf(next);
    const isSameSource = loaded.source === state.source;
    canBeSilent = next.canBeSilent ?? false;
    write(loaded);
    if (isSameSource) {
      moveMedia(loaded.position);
      return;
    }
    startAt = loaded.position;
  }

  function changeVolume(step: number) {
    setVolume(state.volume + step);
  }

  function runKey(key: string) {
    switch (key) {
      case ' ':
      case 'k':
      case 'K':
        toggle();
        return true;
      case 'j':
      case 'J':
        skip(-SKIP_STEP);
        return true;
      case 'l':
      case 'L':
        skip(SKIP_STEP);
        return true;
      case 'ArrowLeft':
        skip(-ARROW_STEP);
        return true;
      case 'ArrowRight':
        skip(ARROW_STEP);
        return true;
      case 'ArrowUp':
        changeVolume(VOLUME_STEP);
        return true;
      case 'ArrowDown':
        changeVolume(-VOLUME_STEP);
        return true;
      case 'm':
      case 'M':
        toggleMute();
        return true;
      default:
        return false;
    }
  }

  function pressKey(event: React.KeyboardEvent) {
    if (hasCommandKey(event)) {
      return false;
    }
    const isHandled = runKey(event.key);
    if (isHandled) {
      event.preventDefault();
    }
    return isHandled;
  }

  function tick() {
    const { position, duration, buffered, speed, isLooping } = state;
    const step = TICK_MS * speed;
    const next = position + step;
    if (next < duration) {
      const filled = Math.min(duration, buffered + step * BUFFER_PACE);
      write({ position: next, buffered: Math.max(buffered, filled) });
      return;
    }
    if (isLooping) {
      write({ position: 0 });
      return;
    }
    write({ position: duration, isPlaying: false, hasEnded: true });
  }

  const actions = {
    attach,
    load,
    pause,
    // NOTE: the state right now, for a timer or an effect that outlives its render.
    peek,
    play,
    pressKey,
    reload,
    seek,
    setLooping,
    setMuted,
    setSpeed,
    setVolume,
    skip,
    toggle,
    toggleFullscreen,
    toggleMute,
    togglePicture,
    // NOTE: changes the state without telling the media, for a simulated player such as a live broadcast.
    write,
  };

  return { actions, subscribe, tick };
}

type MediaStore = ReturnType<typeof createMediaStore>;

type MediaPlayer = MediaState &
  MediaStore['actions'] & {
    shownVolume: number;
    playState: PlayState;
  };

function shownVolumeOf(state: MediaState) {
  if (state.isMuted) {
    return 0;
  }
  return state.volume;
}

function playStateOf(state: MediaState): PlayState {
  if (state.isWaiting) {
    return 'waiting';
  }
  if (state.isPlaying) {
    return 'playing';
  }
  if (state.hasEnded) {
    return 'ended';
  }
  return 'paused';
}

// NOTE: the methods never change between renders: take them out of the player to use them in an effect.
function useMediaPlayer(options: MediaOptions): MediaPlayer {
  const [store] = useState(() => createMediaStore(options));
  const { actions, subscribe, tick } = store;
  const state = useSyncExternalStore(subscribe, actions.peek, actions.peek);
  const isSimulated = state.source === undefined;
  const shouldTick = state.isPlaying && isSimulated;

  useEffect(() => {
    if (!shouldTick) {
      return;
    }
    const timer = setInterval(tick, TICK_MS);
    return () => clearInterval(timer);
  }, [shouldTick, tick]);

  return {
    ...state,
    ...actions,
    shownVolume: shownVolumeOf(state),
    playState: playStateOf(state),
  };
}

type MediaFrameProps = {
  player: MediaPlayer;
  label: string;
  className?: string;
  // NOTE: takes the place of the player shortcuts. Call `player.pressKey` to keep them.
  onKey?: (event: React.KeyboardEvent) => void;
  children?: React.ReactNode;
};

function MediaFrame({
  player,
  label,
  className,
  onKey,
  children,
}: MediaFrameProps) {
  const mark = useId();
  const frameRef = useRef<HTMLDivElement>(null);
  const { attach, pressKey } = player;
  const handleKey = onKey ?? pressKey;

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) {
      return;
    }
    return attach(frame);
  }, [attach]);

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const target = event.target as Node;
    // NOTE: React also sends up the keys pressed in a popup rendered outside the frame.
    const isInside = event.currentTarget.contains(target);
    if (isInside) {
      handleKey(event);
    }
  }

  return (
    <div
      ref={frameRef}
      data-slot='media-frame'
      data-ndekoui-media={mark}
      role='group'
      tabIndex={0}
      aria-label={label}
      className={cn(FRAME, className)}
      onKeyDown={handleKeyDown}
    >
      {children}
    </div>
  );
}

type AudioPlayerProps = Omit<MediaFrameProps, 'onKey'>;

function AudioPlayer({ player, children, ...props }: AudioPlayerProps) {
  const { source } = player;

  return (
    <MediaFrame player={player} {...props}>
      {source !== undefined && (
        <audio src={source} preload='metadata' className='hidden' />
      )}
      {children}
    </MediaFrame>
  );
}

type MediaGroupProps = {
  className?: string;
  children?: React.ReactNode;
};

function keepSpace(event: React.KeyboardEvent) {
  if (event.key === ' ') {
    event.stopPropagation();
  }
}

// NOTE: keeps the space key for the focused button instead of playing or pausing.
function MediaControls({ className, children }: MediaGroupProps) {
  return (
    <div data-slot='media-controls' className={className} onKeyDown={keepSpace}>
      {children}
    </div>
  );
}

function isMediaKey(key: string) {
  const isArrow = key.startsWith('Arrow');
  const isCharacter = key.length === 1;
  return isArrow || isCharacter;
}

function keepMediaKeys(event: React.KeyboardEvent) {
  if (isMediaKey(event.key)) {
    event.stopPropagation();
  }
}

// NOTE: keeps typed characters and arrows away from the player, around a field or a slider.
function MediaKeyGuard({ className, children }: MediaGroupProps) {
  return (
    <div className={className} onKeyDown={keepMediaKeys}>
      {children}
    </div>
  );
}

function playGlyphOf(state: PlayState) {
  switch (state) {
    case 'waiting':
      return <LoaderCircleIcon className='animate-spin' />;
    case 'playing':
      return <PauseIcon />;
    case 'paused':
      return <PlayIcon />;
    case 'ended':
      return <RotateCcwIcon />;
  }
}

const PLAY_LABELS: Record<PlayState, string> = {
  waiting: 'Pause',
  playing: 'Pause',
  paused: 'Play',
  ended: 'Play again',
};

type PlayerPartProps = {
  player: MediaPlayer;
  className?: string;
};

type PlayButtonProps = PlayerPartProps & Pick<ButtonProps, 'variant' | 'size'>;

function PlayButton({
  player,
  variant,
  size = 'icon-lg',
  className,
}: PlayButtonProps) {
  const { playState, toggle } = player;
  const label = PLAY_LABELS[playState];

  return (
    <Button
      variant={variant}
      size={size}
      className={cn('rounded-full', className)}
      aria-label={label}
      title={label}
      onClick={toggle}
    >
      <Swap swapKey={playState}>{playGlyphOf(playState)}</Swap>
    </Button>
  );
}

function skipLabelOf(distance: number) {
  const seconds = Math.abs(distance) / 1000;
  if (distance < 0) {
    return `Back ${seconds} seconds`;
  }
  return `Forward ${seconds} seconds`;
}

type SkipButtonProps = PlayerPartProps &
  Pick<ButtonProps, 'size'> & {
    // NOTE: in milliseconds, negative to go back.
    distance?: number;
  };

function SkipButton({
  player,
  distance = SKIP_STEP,
  size = 'icon',
  className,
}: SkipButtonProps) {
  const label = skipLabelOf(distance);
  const isBack = distance < 0;

  return (
    <Button
      variant='ghost'
      size={size}
      className={className}
      aria-label={label}
      title={label}
      onClick={() => player.skip(distance)}
    >
      {isBack && <Backward10Icon />}
      {!isBack && <Forward10Icon />}
    </Button>
  );
}

type ClockReading = 'both' | 'elapsed' | 'remaining' | 'duration';

function clockTextOf(
  reading: ClockReading,
  position: number,
  duration: number
) {
  const elapsed = formatClock(position);
  const total = formatClock(duration);
  const left = formatClock(duration - position);
  switch (reading) {
    case 'both':
      return `${elapsed} / ${total}`;
    case 'elapsed':
      return elapsed;
    case 'remaining':
      return `-${left}`;
    case 'duration':
      return total;
  }
}

type MediaClockProps = PlayerPartProps & {
  reading?: ClockReading;
};

function MediaClock({ player, reading = 'both', className }: MediaClockProps) {
  const text = clockTextOf(reading, player.position, player.duration);

  return <span className={cn(CLOCK, className)}>{text}</span>;
}

type MediaSeekBarProps = PlayerPartProps &
  Pick<MediaScrubberProps, 'chapters' | 'preview' | 'label'>;

function MediaSeekBar({ player, ...props }: MediaSeekBarProps) {
  return (
    <MediaScrubber
      position={player.position}
      duration={player.duration}
      buffered={player.buffered}
      onSeek={player.seek}
      {...props}
    />
  );
}

type VolumeKey = 'off' | 'low' | 'high';

function volumeKeyOf(volume: number): VolumeKey {
  if (volume <= 0) {
    return 'off';
  }
  if (volume < LOW_VOLUME) {
    return 'low';
  }
  return 'high';
}

function volumeGlyphOf(key: VolumeKey) {
  switch (key) {
    case 'off':
      return <VolumeXIcon />;
    case 'low':
      return <Volume1Icon />;
    case 'high':
      return <Volume2Icon />;
  }
}

function muteLabelOf(isMuted: boolean) {
  if (isMuted) {
    return 'Unmute';
  }
  return 'Mute';
}

type MuteButtonProps = PlayerPartProps & Pick<ButtonProps, 'size'>;

function MuteButton({ player, size = 'icon', className }: MuteButtonProps) {
  const volumeKey = volumeKeyOf(player.shownVolume);
  const label = muteLabelOf(player.isMuted);

  return (
    <Button
      variant='ghost'
      size={size}
      className={className}
      aria-label={label}
      title={label}
      onClick={player.toggleMute}
    >
      <Swap swapKey={volumeKey}>{volumeGlyphOf(volumeKey)}</Swap>
    </Button>
  );
}

const VOLUME_LABELS = ['Volume'];

function VolumeControl({ player, className }: PlayerPartProps) {
  function changeVolume(next: number | readonly number[]) {
    if (typeof next === 'number') {
      player.setVolume(next);
    }
  }

  return (
    <div className={cn('flex items-center gap-1.5', className)}>
      <MuteButton player={player} />
      <MediaKeyGuard className='w-20'>
        <Slider
          value={player.shownVolume}
          onValueChange={changeVolume}
          thumbLabels={VOLUME_LABELS}
          thumbClassName='size-3'
        />
      </MediaKeyGuard>
    </div>
  );
}

function nextSpeedOf(speed: number) {
  const index = SPEEDS.indexOf(speed);
  return SPEEDS[index + 1] ?? 1;
}

function SpeedButton({ player, className }: PlayerPartProps) {
  const { speed, setSpeed } = player;

  return (
    <Button
      variant='ghost'
      size='sm'
      className={cn(SPEED, className)}
      aria-label={`Speed ${speed}x, change it`}
      title='Speed'
      onClick={() => setSpeed(nextSpeedOf(speed))}
    >
      <Swap swapKey={String(speed)}>{`${speed}x`}</Swap>
    </Button>
  );
}

type MediaFailureProps = {
  player: MediaPlayer;
  message?: string;
};

function MediaFailure({
  player,
  message = 'This file could not be played',
}: MediaFailureProps) {
  return (
    <div role='status'>
      {player.hasFailed && (
        <div className={FAILURE}>
          <CircleAlertIcon />
          <span className='flex-1'>{message}</span>
          <Button variant='outline' size='sm' onClick={player.reload}>
            Try again
          </Button>
        </div>
      )}
    </div>
  );
}

export {
  AudioPlayer,
  hasCommandKey,
  MediaClock,
  MediaControls,
  MediaFailure,
  MediaFrame,
  MediaKeyGuard,
  MediaSeekBar,
  MuteButton,
  nextSpeedOf,
  PlayButton,
  playGlyphOf,
  SkipButton,
  SpeedButton,
  SPEEDS,
  TICK_MS,
  useMediaPlayer,
  VolumeControl,
  type AudioPlayerProps,
  type ClockReading,
  type MediaClockProps,
  type MediaFailureProps,
  type MediaFrameProps,
  type MediaGroupProps,
  type MediaOptions,
  type MediaPlayer,
  type MediaSeekBarProps,
  type MediaState,
  type MuteButtonProps,
  type PlayButtonProps,
  type PlayerPartProps,
  type PlayState,
  type SkipButtonProps,
};
