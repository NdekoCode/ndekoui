'use client';

import { useState } from 'react';

import { formatClock, spokenClockOf } from '@/registry/ndeko/lib/media-clock';
import { cn } from '@/registry/ndeko/lib/utils';

const ARROW_STEP = 5_000;

const PAGE_STEP = 15_000;

const TRACK =
  'group/scrubber text-primary focus-visible:ring-ring/25 relative flex h-5 w-full cursor-pointer touch-none items-center rounded-md outline-none select-none focus-visible:ring-[3px]';

const SEGMENTS =
  'flex h-1 w-full gap-0.5 transition-transform duration-150 ease-(--ease-out-strong) group-hover/scrubber:scale-y-150 group-data-dragging/scrubber:scale-y-150 motion-reduce:transition-none';

const SEGMENT = 'bg-foreground/15 relative h-full overflow-hidden rounded-full';

const BUFFERED = 'bg-foreground/15 absolute inset-0 origin-left';

const PLAYED = 'absolute inset-0 origin-left bg-current';

const THUMB =
  'hairline-ring ring-foreground/15 pointer-events-none absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 scale-75 rounded-full bg-white opacity-0 shadow-[0_1px_3px_rgb(0_0_0/0.18)] transition-[scale,opacity] duration-150 ease-(--ease-out-strong) group-hover/scrubber:scale-100 group-hover/scrubber:opacity-100 group-focus-visible/scrubber:scale-100 group-focus-visible/scrubber:opacity-100 group-data-dragging/scrubber:scale-110 group-data-dragging/scrubber:opacity-100 motion-reduce:transition-none';

const READOUT =
  'pointer-events-none absolute bottom-full z-10 mb-1 flex -translate-x-1/2 flex-col items-center gap-1.5 transition-opacity duration-150 starting:opacity-0';

const READOUT_TEXT =
  'bg-foreground text-background flex max-w-44 items-center gap-1.5 rounded-md px-1.5 py-0.5 text-xs font-medium whitespace-nowrap tabular-nums';

type Chapter = {
  start: number;
  title: string;
};

// NOTE: the last chapter started at this position, or -1 before the first one.
function chapterIndexAt(chapters: readonly Chapter[], position: number) {
  return chapters.findLastIndex((chapter) => chapter.start <= position);
}

function shareOf(position: number, duration: number) {
  if (duration <= 0) {
    return 0;
  }
  const share = position / duration;
  return Math.min(1, Math.max(0, share));
}

function rawTargetOf(key: string, position: number, duration: number) {
  switch (key) {
    case 'ArrowRight':
    case 'ArrowUp':
      return position + ARROW_STEP;
    case 'ArrowLeft':
    case 'ArrowDown':
      return position - ARROW_STEP;
    case 'PageUp':
      return position + PAGE_STEP;
    case 'PageDown':
      return position - PAGE_STEP;
    case 'Home':
      return 0;
    case 'End':
      return duration;
    default:
      return undefined;
  }
}

// NOTE: where a key moves the position, or undefined when the key does not seek.
function seekTargetOf(key: string, position: number, duration: number) {
  const target = rawTargetOf(key, position, duration);
  if (target === undefined) {
    return undefined;
  }
  const capped = Math.min(target, duration);
  return Math.max(0, capped);
}

function spokenPositionOf(position: number, duration: number) {
  const spokenPosition = spokenClockOf(position);
  const spokenDuration = spokenClockOf(duration);
  return `${spokenPosition} of ${spokenDuration}`;
}

function presenceMarkOf(isPresent: boolean) {
  if (isPresent) {
    return '';
  }
  return undefined;
}

type TrackPointerEvent = React.PointerEvent<HTMLElement>;

function pointerShareOf(event: TrackPointerEvent) {
  const bounds = event.currentTarget.getBoundingClientRect();
  const offset = event.clientX - bounds.left;
  return shareOf(offset, bounds.width);
}

// NOTE: follows the pointer over a horizontal track. Spread `trackProps` on the track.
function useScrub(onShareChange: (share: number) => void) {
  const [isDragging, setIsDragging] = useState(false);
  const [hoveredShare, setHoveredShare] = useState<number>();

  function press(event: TrackPointerEvent) {
    const isPrimary = event.button === 0;
    if (!isPrimary) {
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
    onShareChange(pointerShareOf(event));
  }

  function follow(event: TrackPointerEvent) {
    const share = pointerShareOf(event);
    setHoveredShare(share);
    if (isDragging) {
      onShareChange(share);
    }
  }

  function release() {
    setIsDragging(false);
  }

  function leave() {
    setHoveredShare(undefined);
  }

  const trackProps = {
    'data-dragging': presenceMarkOf(isDragging),
    onPointerDown: press,
    onPointerMove: follow,
    onPointerUp: release,
    onPointerCancel: release,
    onPointerLeave: leave,
  };

  return { isDragging, hoveredShare, trackProps };
}

type SeekSliderOptions = {
  position: number;
  duration: number;
  label: string;
  onSeek: (target: number) => void;
};

// NOTE: the pointer, the keyboard and the spoken value of a track that seeks. Spread `sliderProps` on the track.
function useSeekSlider({
  position,
  duration,
  label,
  onSeek,
}: SeekSliderOptions) {
  const { hoveredShare, trackProps } = useScrub((share) =>
    onSeek(share * duration)
  );

  function pressKey(event: React.KeyboardEvent) {
    const target = seekTargetOf(event.key, position, duration);
    if (target === undefined) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    onSeek(target);
  }

  const sliderProps = {
    ...trackProps,
    role: 'slider',
    tabIndex: 0,
    'aria-label': label,
    'aria-valuemin': 0,
    'aria-valuemax': Math.round(duration),
    'aria-valuenow': Math.round(position),
    'aria-valuetext': spokenPositionOf(position, duration),
    onKeyDown: pressKey,
  };

  return { hoveredShare, sliderProps };
}

type Span = {
  start: number;
  end: number;
};

function spansOf(chapters: readonly Chapter[], duration: number): Span[] {
  const laterStarts = chapters.slice(1).map((chapter) => chapter.start);
  const starts = [0, ...laterStarts];
  const ends = [...laterStarts, duration];
  return starts.map((start, index) => ({ start, end: ends[index] }));
}

function spanStyleOf(span: Span) {
  const length = span.end - span.start;
  return { flex: `${length} 1 0%` };
}

function fillStyleOf(span: Span, position: number) {
  const inside = position - span.start;
  const length = span.end - span.start;
  const share = shareOf(inside, length);
  return { transform: `scaleX(${share})` };
}

function leftStyleOf(share: number) {
  const percent = share * 100;
  return { left: `${percent}%` };
}

function readoutStyleOf(share: number, isWide: boolean) {
  const percent = share * 100;
  if (isWide) {
    return { left: `clamp(5.5rem,${percent}%,calc(100% - 5.5rem))` };
  }
  return { left: `clamp(1.5rem,${percent}%,calc(100% - 1.5rem))` };
}

type ReadoutProps = {
  share: number;
  duration: number;
  chapters: readonly Chapter[];
  preview?: (time: number) => React.ReactNode;
};

function Readout({ share, duration, chapters, preview }: ReadoutProps) {
  const time = share * duration;
  const chapterIndex = chapterIndexAt(chapters, time);
  const chapter = chapters[chapterIndex];
  const hasPreview = preview !== undefined;
  const hasChapters = chapters.length > 0;
  const isWide = hasPreview || hasChapters;

  return (
    <span
      className={READOUT}
      style={readoutStyleOf(share, isWide)}
      aria-hidden='true'
    >
      {preview?.(time)}
      <span className={READOUT_TEXT}>
        {chapter && <span className='truncate'>{chapter.title}</span>}
        {formatClock(time)}
      </span>
    </span>
  );
}

const NO_CHAPTERS: readonly Chapter[] = [];

type MediaScrubberProps = {
  // NOTE: every time is in milliseconds.
  position: number;
  duration: number;
  buffered?: number;
  chapters?: readonly Chapter[];
  onSeek: (target: number) => void;
  // NOTE: drawn above the clock while the pointer is over the track, for the time under it.
  preview?: (time: number) => React.ReactNode;
  label?: string;
  className?: string;
};

function MediaScrubber({
  position,
  duration,
  buffered = 0,
  chapters = NO_CHAPTERS,
  onSeek,
  preview,
  label = 'Seek',
  className,
}: MediaScrubberProps) {
  const { hoveredShare, sliderProps } = useSeekSlider({
    position,
    duration,
    label,
    onSeek,
  });
  const spans = spansOf(chapters, duration);
  const share = shareOf(position, duration);

  return (
    <div
      data-slot='media-scrubber'
      className={cn(TRACK, className)}
      {...sliderProps}
    >
      <span className={SEGMENTS}>
        {spans.map((span) => (
          <span key={span.start} className={SEGMENT} style={spanStyleOf(span)}>
            <span className={BUFFERED} style={fillStyleOf(span, buffered)} />
            <span className={PLAYED} style={fillStyleOf(span, position)} />
          </span>
        ))}
      </span>
      <span className={THUMB} style={leftStyleOf(share)} />
      {hoveredShare !== undefined && (
        <Readout
          share={hoveredShare}
          duration={duration}
          chapters={chapters}
          preview={preview}
        />
      )}
    </div>
  );
}

export {
  chapterIndexAt,
  MediaScrubber,
  presenceMarkOf,
  seekTargetOf,
  shareOf,
  spokenPositionOf,
  useScrub,
  useSeekSlider,
  type Chapter,
  type MediaScrubberProps,
};
