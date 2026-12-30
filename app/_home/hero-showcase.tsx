'use client';

import { useState, type ComponentType, type CSSProperties } from 'react';

import {
  CARD_SURFACE as TASK_CARD_SURFACE,
  TaskCardBody,
  TRACKED_CARD,
} from '@/registry/ndeko/blocks/boards/boards-01/card-parts';
import { TASKS } from '@/registry/ndeko/blocks/boards/boards-01/data';
import { TRAY } from '@/app/_site/tray';
import Activity05 from '@/registry/ndeko/components/activity/activity-05';
import AudioPlayer01 from '@/registry/ndeko/components/audio-player/audio-player-01';
import Button27 from '@/registry/ndeko/components/button/button-27';
import Button35 from '@/registry/ndeko/components/button/button-35';
import Button40 from '@/registry/ndeko/components/button/button-40';
import CalendarDatePicker02 from '@/registry/ndeko/components/calendar-date-picker/calendar-date-picker-02';
import Card03 from '@/registry/ndeko/components/card/card-03';
import Comment03 from '@/registry/ndeko/components/comment/comment-03';
import Crypto02 from '@/registry/ndeko/components/crypto/crypto-02';
import Notification16 from '@/registry/ndeko/components/notification/notification-16';
import Notification28 from '@/registry/ndeko/components/notification/notification-28';
import Slider26 from '@/registry/ndeko/components/slider/slider-26';
import Subtask01 from '@/registry/ndeko/components/subtask/subtask-01';
import Switch12 from '@/registry/ndeko/components/switch/switch-12';
import Teams08 from '@/registry/ndeko/components/teams/teams-08';
import Tooltip09 from '@/registry/ndeko/components/tooltip/tooltip-09';
import Voice01 from '@/registry/ndeko/components/voice/voice-01';
import { cn } from '@/registry/ndeko/lib/utils';

type Swatch = {
  name: string;
  /** Left out for the theme's own colour, so the default look is exactly the theme. */
  primary?: string;
  inkLight?: string;
  inkDark?: string;
  dot: string;
};

const SWATCHES: Swatch[] = [
  { name: 'Indigo', dot: 'hsl(239 84% 67%)' },
  {
    name: 'Blue',
    primary: 'hsl(217 91% 60%)',
    inkLight: 'hsl(221 83% 53%)',
    inkDark: 'hsl(213 94% 68%)',
    dot: 'hsl(217 91% 60%)',
  },
  {
    name: 'Violet',
    primary: 'hsl(262 83% 62%)',
    inkLight: 'hsl(263 70% 50%)',
    inkDark: 'hsl(255 92% 76%)',
    dot: 'hsl(262 83% 62%)',
  },
  {
    name: 'Rose',
    primary: 'hsl(347 77% 56%)',
    inkLight: 'hsl(345 83% 47%)',
    inkDark: 'hsl(351 95% 71%)',
    dot: 'hsl(347 77% 56%)',
  },
  {
    name: 'Emerald',
    primary: 'hsl(160 84% 36%)',
    inkLight: 'hsl(161 94% 30%)',
    inkDark: 'hsl(156 72% 67%)',
    dot: 'hsl(160 84% 36%)',
  },
];

/** The ink pair follows the theme of the page: the darker shade on light, the lighter one on dark. */
const INK_BY_THEME =
  '[--primary-ink:var(--swatch-ink-light)] dark:[--primary-ink:var(--swatch-ink-dark)]';

type Piece = {
  name: string;
  Piece: ComponentType;
  /** It draws its own card, so it sits on the stage without a second ring around it. */
  hasOwnSurface?: boolean;
  /**
   * Shown as a still picture. The notification stack opens on hover and focus in the catalogue;
   * on the stage it would grow under the fade, so it keeps its folded look and loses its controls.
   */
  isStill?: boolean;
};

const SHOWN_TASK = TASKS['task-142'];

function TaskCard() {
  return (
    <div className={cn(TASK_CARD_SURFACE, TRACKED_CARD, 'w-full')}>
      <TaskCardBody task={SHOWN_TASK} />
    </div>
  );
}

/*
 * Pieces that read without a click, one list per column. The columns are balanced by height so
 * they all run a little past the bottom of the stage and fade out on the same line.
 */
const COLUMNS: Piece[][][] = [
  [
    [{ name: 'notification-16', Piece: Notification16, hasOwnSurface: true }],
    [{ name: 'boards-01-card', Piece: TaskCard, hasOwnSurface: true }],
    [{ name: 'slider-26', Piece: Slider26 }],
    [
      { name: 'switch-12', Piece: Switch12 },
      { name: 'button-35', Piece: Button35 },
    ],
    [{ name: 'comment-03', Piece: Comment03 }],
  ],
  [
    [{ name: 'tooltip-09', Piece: Tooltip09 }],
    [{ name: 'subtask-01', Piece: Subtask01 }],
    [{ name: 'teams-08', Piece: Teams08, hasOwnSurface: true }],
  ],
  [
    [
      {
        name: 'calendar-date-picker-02',
        Piece: CalendarDatePicker02,
        hasOwnSurface: true,
      },
    ],
    [{ name: 'notification-28', Piece: Notification28, isStill: true }],
    [
      { name: 'button-40', Piece: Button40 },
      { name: 'button-27', Piece: Button27 },
    ],
    [{ name: 'activity-05', Piece: Activity05 }],
  ],
  [
    [{ name: 'voice-01', Piece: Voice01 }],
    [{ name: 'crypto-02', Piece: Crypto02, hasOwnSurface: true }],
    [{ name: 'audio-player-01', Piece: AudioPlayer01, hasOwnSurface: true }],
    [{ name: 'card-03', Piece: Card03, hasOwnSurface: true }],
  ],
];

/** A column that would sit below the stage is not rendered, so keyboard focus never lands out of sight. */
const COLUMN_VISIBILITY = [
  'flex',
  'hidden md:flex',
  'hidden xl:flex',
  'hidden min-[90rem]:flex',
];

function columnKeyOf(column: Piece[][]) {
  return column.map(groupKeyOf).join('|');
}

function themeStyleOf(swatch: Swatch): CSSProperties | undefined {
  if (!swatch.primary) {
    return undefined;
  }
  return {
    '--primary': swatch.primary,
    '--ring': swatch.primary,
    '--chart-1': swatch.primary,
    '--chart-2': `color-mix(in oklab, ${swatch.primary} 72%, white)`,
    '--chart-3': `color-mix(in oklab, ${swatch.primary} 48%, white)`,
    '--swatch-ink-light': swatch.inkLight,
    '--swatch-ink-dark': swatch.inkDark,
  } as CSSProperties;
}

function themeClassOf(swatch: Swatch) {
  if (!swatch.primary) {
    return undefined;
  }
  return INK_BY_THEME;
}

function dotStyleOf(swatch: Swatch): CSSProperties {
  return { backgroundColor: swatch.dot };
}

function groupKeyOf(group: Piece[]) {
  return group.map((piece) => piece.name).join('+');
}

type SwatchPickerProps = {
  activeIndex: number;
  onPick: (index: number) => void;
};

function SwatchPicker({ activeIndex, onPick }: SwatchPickerProps) {
  return (
    <div
      role='radiogroup'
      aria-label='Primary colour of the components above'
      className='flex items-center gap-2'
    >
      {SWATCHES.map((swatch, index) => {
        const isActive = index === activeIndex;

        function pick() {
          onPick(index);
        }

        return (
          <button
            key={swatch.name}
            type='button'
            role='radio'
            aria-checked={isActive}
            aria-label={swatch.name}
            onClick={pick}
            style={dotStyleOf(swatch)}
            className={cn(
              'focus-visible:ring-ring/40 ring-offset-background size-5 rounded-full ring-offset-2 transition-[box-shadow,scale] duration-150 outline-none focus-visible:ring-[3px] active:scale-90',
              isActive && 'ring-foreground/40 ring-2'
            )}
          />
        );
      })}
    </div>
  );
}

const CARD_SURFACE = 'bg-card p-5 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

function hasOwnSurfaceOf(group: Piece[]) {
  return group.some((piece) => piece.hasOwnSurface);
}

function surfaceOf(group: Piece[]) {
  if (hasOwnSurfaceOf(group)) {
    return '';
  }
  return CARD_SURFACE;
}

/** A still piece keeps its picture and drops the row of buttons under it. */
const STILL_PIECE = '[&>div>div]:hidden';

function PieceCard({ group }: { group: Piece[] }) {
  return (
    <div
      className={cn(
        surfaceOf(group),
        'mb-1.5 flex flex-wrap items-center justify-center gap-4 rounded-[calc(1.75rem-0.375rem)] last:mb-0'
      )}
    >
      {group.map(({ name, Piece, isStill }) => (
        <div
          key={name}
          inert={isStill}
          className={cn(
            'flex max-w-full min-w-0 grow justify-center',
            isStill && STILL_PIECE
          )}
        >
          <Piece />
        </div>
      ))}
    </div>
  );
}

/** Shorter than the shortest column at every width, so all of them run past the same line. */
const STAGE_HEIGHT = 'h-[36rem] md:h-[52rem]';

/** The stage fades and blurs out into the page at its bottom edge. */
const STAGE_FADE =
  '[mask-image:linear-gradient(to_bottom,black_62%,transparent_98%)]';

/**
 * Catalogue items laid out on one stage, as they install, with a colour picker that re-themes all
 * of them at once. All of them answer clicks, except the notification stack, shown still.
 */
export function HeroShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = SWATCHES[activeIndex];

  return (
    <div className='relative text-left'>
      <div
        style={themeStyleOf(active)}
        className={cn(
          TRAY,
          'relative overflow-clip',
          STAGE_HEIGHT,
          STAGE_FADE,
          themeClassOf(active)
        )}
      >
        <div
          aria-hidden='true'
          className='pointer-events-none absolute inset-x-0 bottom-0 z-10 h-40 [mask-image:linear-gradient(to_bottom,transparent,black_75%)] backdrop-blur-[3px]'
        />
        <div className='grid grid-cols-[minmax(0,1fr)] gap-x-1.5 md:grid-cols-2 xl:grid-cols-3 min-[90rem]:grid-cols-4'>
          {COLUMNS.map((column, index) => (
            <div
              key={columnKeyOf(column)}
              className={cn('min-w-0 flex-col', COLUMN_VISIBILITY[index])}
            >
              {column.map((group) => (
                <PieceCard key={groupKeyOf(group)} group={group} />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className='surface-raised absolute bottom-6 left-1/2 z-20 flex h-11 -translate-x-1/2 items-center gap-3.5 rounded-full ps-4 pe-3.5'>
        <span className='text-muted-foreground text-[13px] font-medium whitespace-nowrap'>
          Change their colour
        </span>
        <SwatchPicker activeIndex={activeIndex} onPick={setActiveIndex} />
      </div>
    </div>
  );
}
