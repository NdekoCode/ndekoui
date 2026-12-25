'use client';

import { useId, useState, type KeyboardEvent } from 'react';

import {
  CalendarIcon,
  FolderIcon,
  ImageIcon,
  MailIcon,
  MusicIcon,
  SettingsIcon,
  StickyNoteIcon,
  XIcon,
} from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import { focusOn } from '@/registry/ndeko/ui/page-moves';

const TILE_PX = 44;

/** Growth of a tile by its distance to the pointer. */
const REACH = [1.45, 1.22, 1.08];

const FIRST_OPEN = [3];

const STAGE =
  'bg-foreground/[0.03] hairline-ring ring-border relative flex h-80 w-full flex-col items-center justify-between overflow-hidden rounded-xl p-4';

const WINDOW =
  'surface-raised flex w-full max-w-72 flex-col gap-2 rounded-xl p-3 transition-[opacity,translate,scale] duration-200 ease-(--ease-out-strong) starting:translate-y-6 starting:scale-95 starting:opacity-0 motion-reduce:transition-opacity';

const SHELF = 'surface-raised flex items-end gap-1 rounded-2xl p-1.5';

const TILE =
  'group/tile relative flex size-11 cursor-pointer items-center justify-center outline-none transition-transform duration-150 ease-(--ease-out-strong) motion-reduce:transition-none max-sm:size-9';

const FACE =
  'chip-3d group-focus-visible/tile:ring-ring/40 flex size-full items-center justify-center rounded-xl transition-transform duration-150 group-focus-visible/tile:ring-[3px] group-active/tile:scale-90 [&_svg]:size-5';

const NAME =
  'bg-foreground text-background pointer-events-none absolute -top-8 rounded-md px-1.5 py-0.5 text-xs font-medium whitespace-nowrap opacity-0 transition-opacity duration-150 group-hover/tile:opacity-100 group-focus-visible/tile:opacity-100';

const DOT =
  'bg-foreground/60 absolute -bottom-1 size-1 rounded-full transition-[opacity,scale] duration-200 starting:scale-0 starting:opacity-0';

const APPS = [
  {
    name: 'Files',
    icon: FolderIcon,
    note: 'Six folders, the last one opened on Tuesday.',
  },
  {
    name: 'Mail',
    icon: MailIcon,
    note: 'Two letters wait for an answer.',
  },
  {
    name: 'Calendar',
    icon: CalendarIcon,
    note: 'The oven check is at three.',
  },
  {
    name: 'Notes',
    icon: StickyNoteIcon,
    note: 'Your last note is the flour order.',
  },
  {
    name: 'Music',
    icon: MusicIcon,
    note: 'Paused in the middle of a waltz.',
  },
  {
    name: 'Photos',
    icon: ImageIcon,
    note: 'Forty new pictures of the shop window.',
  },
  {
    name: 'Settings',
    icon: SettingsIcon,
    note: 'Everything is up to date.',
  },
];

function scaleOf(index: number, near: number) {
  const distance = Math.abs(index - near);
  return REACH[distance] ?? 1;
}

function growthOf(index: number, near: number) {
  return (scaleOf(index, near) - 1) * TILE_PX;
}

function shiftOf(index: number, near: number) {
  const first = Math.min(index, near);
  const last = Math.max(index, near);
  const ends = growthOf(index, near) + growthOf(near, near);
  let shift = -ends / 2;
  for (let place = first; place <= last; place += 1) {
    shift += growthOf(place, near);
  }
  return shift * Math.sign(index - near);
}

function tileStyleOf(index: number, near: number | null) {
  const origin = { transformOrigin: 'bottom' };
  if (near === null) {
    return { ...origin, transform: 'translateX(0px) scale(1)' };
  }
  const scale = scaleOf(index, near);
  const shift = shiftOf(index, near).toFixed(1);
  return { ...origin, transform: `translateX(${shift}px) scale(${scale})` };
}

function neighbourOf(index: number, key: string) {
  const last = APPS.length - 1;
  switch (key) {
    case 'ArrowLeft':
      return Math.max(index - 1, 0);
    case 'ArrowRight':
      return Math.min(index + 1, last);
    case 'Home':
      return 0;
    case 'End':
      return last;
    default:
      return null;
  }
}

function tabStopOf(isStop: boolean) {
  if (isStop) {
    return 0;
  }
  return -1;
}

export default function Dock01() {
  const base = useId();
  const [open, setOpen] = useState(FIRST_OPEN);
  const [near, setNear] = useState<number | null>(null);
  const [stop, setStop] = useState(0);
  const front = open.at(-1);

  function bringUp(index: number) {
    const others = open.filter((kept) => kept !== index);
    setOpen([...others, index]);
  }

  function focusTile(index: number) {
    setStop(index);
    setNear(index);
  }

  function pressKey(event: KeyboardEvent) {
    const next = neighbourOf(stop, event.key);
    if (next === null) {
      return;
    }
    event.preventDefault();
    setStop(next);
    focusOn(`${base}-${next}`);
  }

  return (
    <section aria-label='Desk with a dock' className='w-full max-w-2xl'>
      <div className={STAGE}>
        <div
          className='flex min-h-0 w-full flex-1 items-center justify-center'
          role='status'
        >
          {front === undefined ? (
            <p className='text-muted-foreground text-[13px]'>
              Every window is closed. Pick one from the dock.
            </p>
          ) : (
            <div key={front} className={WINDOW}>
              <div className='flex items-center gap-2'>
                <h3 className='min-w-0 flex-1 truncate text-sm font-medium'>
                  {APPS[front].name}
                </h3>
                <Button
                  variant='ghost'
                  size='icon-sm'
                  aria-label={`Close ${APPS[front].name}`}
                  onClick={() => setOpen(open.slice(0, -1))}
                >
                  <XIcon />
                </Button>
              </div>
              <p className='text-muted-foreground text-[13px] text-pretty'>
                {APPS[front].note}
              </p>
            </div>
          )}
        </div>
        <div
          role='toolbar'
          aria-label='Dock'
          className={SHELF}
          onKeyDown={pressKey}
          onPointerLeave={() => setNear(null)}
        >
          {APPS.map(({ name, icon: Icon }, index) => {
            const isOpen = open.includes(index);
            return (
              <button
                key={name}
                type='button'
                id={`${base}-${index}`}
                tabIndex={tabStopOf(index === stop)}
                aria-label={name}
                aria-pressed={isOpen}
                className={TILE}
                style={tileStyleOf(index, near)}
                onPointerEnter={() => setNear(index)}
                onFocus={() => focusTile(index)}
                onBlur={() => setNear(null)}
                onClick={() => bringUp(index)}
              >
                <span aria-hidden='true' className={NAME}>
                  {name}
                </span>
                <span className={FACE}>
                  <Icon />
                </span>
                {isOpen && <span className={DOT} />}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
