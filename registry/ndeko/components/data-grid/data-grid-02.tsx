'use client';

import { useState } from 'react';

import { PinIcon, PinOffIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Label } from '@/registry/ndeko/ui/label';
import { Switch } from '@/registry/ndeko/ui/switch';

import { GRID_CARD, HINT, TOOLBAR } from './_parts/cells';

const FIRST_WIDTH = 144;

const WEEK_WIDTH = 84;

const FULL = 100;

const DEPOTS = [
  {
    name: 'Harbor Row',
    loads: [62, 70, 74, 81, 88, 96, 104, 98, 90, 84, 72, 66],
  },
  {
    name: 'Mill Bridge',
    loads: [48, 52, 57, 60, 66, 71, 77, 80, 76, 70, 61, 55],
  },
  {
    name: 'Pinecrest',
    loads: [83, 86, 91, 97, 103, 109, 106, 99, 94, 89, 85, 80],
  },
  {
    name: 'Quarry Lane',
    loads: [35, 38, 44, 47, 52, 58, 63, 61, 54, 49, 42, 37],
  },
  {
    name: 'Saltmarsh',
    loads: [71, 69, 73, 78, 82, 87, 92, 101, 97, 88, 79, 74],
  },
  {
    name: 'Windmill Yard',
    loads: [55, 59, 64, 68, 70, 75, 79, 83, 78, 72, 65, 60],
  },
];

const HEAD_CELL =
  'bg-card text-muted-foreground hairline-b border-border h-10 px-2 text-xs font-medium whitespace-nowrap';

const BODY_CELL = 'hairline-b border-border h-10 px-1 text-[13px]';

const STUCK = 'bg-card sticky z-10';

const LEFT_EDGE =
  'after:bg-border after:absolute after:inset-y-0 after:right-0 after:w-(--hairline) after:opacity-0 after:transition-opacity after:duration-150 data-lifted:after:opacity-100';

const RIGHT_EDGE =
  'before:bg-border before:absolute before:inset-y-0 before:left-0 before:w-(--hairline)';

const PIN =
  'hover:text-foreground hover:bg-foreground/5 focus-visible:ring-ring/40 aria-pressed:text-primary-ink mx-auto flex h-7 cursor-pointer items-center gap-1 rounded-md px-1.5 tabular-nums outline-none transition-colors duration-150 focus-visible:ring-[3px] [&_svg]:size-3 [&_svg]:opacity-60';

const LOAD =
  'flex h-8 items-center justify-center rounded-md tabular-nums transition-colors duration-150';

const WEEKS = DEPOTS[0].loads.map((_, week) => week);

const TABLE_WIDTH = FIRST_WIDTH + WEEK_WIDTH * (WEEKS.length + 1);

const FIRST_STYLE = { left: 0, width: FIRST_WIDTH };

const CROWDED_WEEKS = DEPOTS.flatMap((depot) => depot.loads).filter(
  (load) => load > FULL
).length;

function orderedWeeks(pinned: number | null) {
  if (pinned === null) {
    return WEEKS;
  }
  return [pinned, ...WEEKS.filter((week) => week !== pinned)];
}

function averageOf(loads: number[]) {
  let total = 0;
  for (const load of loads) {
    total += load;
  }
  return Math.floor(total / loads.length);
}

function pinnedClassOf(isPinned: boolean) {
  if (isPinned) {
    return 'bg-card sticky z-10 after:bg-border after:absolute after:inset-y-0 after:right-0 after:w-(--hairline)';
  }
  return '';
}

function pinnedStyleOf(isPinned: boolean) {
  if (isPinned) {
    return { left: FIRST_WIDTH, width: WEEK_WIDTH };
  }
  return { width: WEEK_WIDTH };
}

function totalClassOf(isKept: boolean) {
  if (isKept) {
    return 'sticky right-0 z-10';
  }
  return 'relative';
}

function Load({ load }: { load: number }) {
  if (load > FULL) {
    return (
      <span
        className={cn(
          LOAD,
          'bg-warning/15 text-warning-foreground font-medium'
        )}
      >
        {`${load}%`}
      </span>
    );
  }
  const share = Math.floor(load / 5);
  const background = `color-mix(in oklab, var(--primary) ${share}%, transparent)`;

  return (
    <span className={LOAD} style={{ background }}>
      {`${load}%`}
    </span>
  );
}

type WeekHeadProps = {
  week: number;
  isPinned: boolean;
  onToggle: () => void;
};

function WeekHead({ week, isPinned, onToggle }: WeekHeadProps) {
  return (
    <th
      scope='col'
      style={pinnedStyleOf(isPinned)}
      className={cn(HEAD_CELL, pinnedClassOf(isPinned))}
    >
      <button
        type='button'
        aria-pressed={isPinned}
        aria-label={`Pin Week ${week + 1} beside the depots`}
        className={PIN}
        onClick={onToggle}
      >
        {`W${week + 1}`}
        {isPinned && <PinOffIcon />}
        {!isPinned && <PinIcon />}
      </button>
    </th>
  );
}

export default function DataGrid02() {
  const [pinned, setPinned] = useState<number | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isKept, setIsKept] = useState(true);
  const weeks = orderedWeeks(pinned);

  function togglePin(week: number) {
    if (pinned === week) {
      setPinned(null);
      return;
    }
    setPinned(week);
  }

  return (
    <section
      aria-label='Depot load by week'
      className={cn(GRID_CARD, 'max-w-3xl')}
    >
      <div className={TOOLBAR}>
        <h3 className='text-sm font-medium'>Depot load</h3>
        <p className={HINT}>
          {`Illustrative, ${CROWDED_WEEKS} weeks over capacity`}
        </p>
        <Label className='ml-auto text-xs font-normal'>
          <Switch checked={isKept} onCheckedChange={setIsKept} />
          Keep the average in view
        </Label>
      </div>
      <div
        className='hairline-t border-border overflow-x-auto overscroll-x-contain'
        tabIndex={0}
        role='region'
        aria-label='Weeks, scrolls sideways'
        onScroll={(event) => setIsScrolled(event.currentTarget.scrollLeft > 0)}
      >
        <table
          className='table-fixed border-separate border-spacing-0'
          style={{ width: TABLE_WIDTH }}
        >
          <thead>
            <tr>
              <th
                scope='col'
                data-lifted={isScrolled || undefined}
                style={FIRST_STYLE}
                className={cn(HEAD_CELL, STUCK, LEFT_EDGE, 'px-3 text-left')}
              >
                Depot
              </th>
              {weeks.map((week) => (
                <WeekHead
                  key={week}
                  week={week}
                  isPinned={pinned === week}
                  onToggle={() => togglePin(week)}
                />
              ))}
              <th
                scope='col'
                style={{ width: WEEK_WIDTH }}
                className={cn(HEAD_CELL, RIGHT_EDGE, totalClassOf(isKept))}
              >
                Average
              </th>
            </tr>
          </thead>
          <tbody className='[&>tr:last-child>*]:border-b-0'>
            {DEPOTS.map((depot) => (
              <tr key={depot.name}>
                <th
                  scope='row'
                  data-lifted={isScrolled || undefined}
                  style={FIRST_STYLE}
                  className={cn(
                    BODY_CELL,
                    STUCK,
                    LEFT_EDGE,
                    'px-3 text-left font-medium'
                  )}
                >
                  {depot.name}
                </th>
                {weeks.map((week) => (
                  <td
                    key={week}
                    style={pinnedStyleOf(pinned === week)}
                    className={cn(BODY_CELL, pinnedClassOf(pinned === week))}
                  >
                    <Load load={depot.loads[week]} />
                  </td>
                ))}
                <td
                  className={cn(
                    BODY_CELL,
                    'bg-card text-center font-medium tabular-nums',
                    RIGHT_EDGE,
                    totalClassOf(isKept)
                  )}
                >
                  {`${averageOf(depot.loads)}%`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
