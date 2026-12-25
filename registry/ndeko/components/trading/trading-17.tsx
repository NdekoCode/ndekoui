'use client';

import { useState } from 'react';

import {
  BellIcon,
  BellOffIcon,
  CalendarIcon,
  ChevronDownIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { AnimatedSize } from '@/registry/ndeko/ui/animated-size';
import { Button } from '@/registry/ndeko/ui/button';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';

import { ILLUSTRATIVE, Panel } from './_parts/panel';

const ROW_BUTTON =
  'focus-visible:ring-ring/25 hover:bg-foreground/[0.03] flex min-h-12 min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-md px-2 text-start outline-none transition-colors duration-150 focus-visible:ring-[3px]';

const CHEVRON =
  'text-muted-foreground size-3.5 shrink-0 transition-transform duration-200 motion-reduce:transition-none';

const FIGURES = 'grid grid-cols-3 gap-2 px-2 pt-1 pb-3 sm:ps-16';

type Impact = 1 | 2 | 3;

const IMPACTS: readonly Impact[] = [1, 2, 3];

const IMPACT_WORDS: Record<Impact, string> = {
  1: 'Low impact',
  2: 'Medium impact',
  3: 'High impact',
};

const IMPACT_BARS: Record<Impact, string> = {
  1: 'bg-foreground/50 w-1 rounded-full',
  2: 'bg-warning w-1 rounded-full',
  3: 'bg-destructive w-1 rounded-full',
};

const EMPTY_BAR = 'bg-foreground/15 w-1 rounded-full';

type Least = '1' | '2' | '3';

const IMPACT_SEGMENTS: readonly Segment<Least>[] = [
  { value: '1', label: 'All' },
  { value: '2', label: 'Medium up' },
  { value: '3', label: 'High only' },
];

type Release = {
  id: number;
  day: string;
  time: string;
  title: string;
  region: string;
  impact: Impact;
  previous: string;
  expected: string;
  actual?: string;
};

const DAYS = ['Today', 'Tomorrow', 'Friday'];

const RELEASES: readonly Release[] = [
  {
    id: 1,
    day: 'Today',
    time: '08:30',
    title: 'Consumer prices',
    region: 'Northern Union',
    impact: 3,
    previous: '2.6%',
    expected: '2.5%',
    actual: '2.4%',
  },
  {
    id: 2,
    day: 'Today',
    time: '10:00',
    title: 'Factory orders',
    region: 'Westmark',
    impact: 2,
    previous: '0.3%',
    expected: '0.5%',
  },
  {
    id: 3,
    day: 'Today',
    time: '14:00',
    title: 'Crude stockpiles',
    region: 'Westmark',
    impact: 1,
    previous: '1.9M',
    expected: '1.2M',
  },
  {
    id: 4,
    day: 'Tomorrow',
    time: '09:00',
    title: 'Central bank rate decision',
    region: 'Northern Union',
    impact: 3,
    previous: '3.25%',
    expected: '3.00%',
  },
  {
    id: 5,
    day: 'Tomorrow',
    time: '11:30',
    title: 'Retail sales',
    region: 'Southport',
    impact: 2,
    previous: '0.8%',
    expected: '0.4%',
  },
  {
    id: 6,
    day: 'Friday',
    time: '08:30',
    title: 'New jobs',
    region: 'Westmark',
    impact: 3,
    previous: '142K',
    expected: '155K',
  },
  {
    id: 7,
    day: 'Friday',
    time: '10:00',
    title: 'Consumer mood survey',
    region: 'Southport',
    impact: 1,
    previous: '71.8',
    expected: '72.5',
  },
];

function releasesOn(day: string, least: Least) {
  const smallest = Number(least);
  const heavy = RELEASES.filter((release) => release.impact >= smallest);
  return heavy.filter((release) => release.day === day);
}

function toggled(known: readonly number[], id: number) {
  if (known.includes(id)) {
    return known.filter((other) => other !== id);
  }
  return [...known, id];
}

function barClassOf(place: Impact, impact: Impact) {
  if (place > impact) {
    return EMPTY_BAR;
  }
  return IMPACT_BARS[impact];
}

function reminderLabelOf(isOn: boolean, title: string) {
  if (isOn) {
    return `Stop the reminder for ${title}`;
  }
  return `Remind me before ${title}`;
}

function reminderSpokenOf(isOn: boolean, title: string) {
  if (isOn) {
    return `Reminder set 10 minutes before ${title}`;
  }
  return `Reminder removed for ${title}`;
}

function countWordsOf(count: number) {
  if (count === 0) {
    return 'No reminders set';
  }
  if (count === 1) {
    return '1 reminder, 10 minutes before';
  }
  return `${count} reminders, 10 minutes before each`;
}

function ImpactMark({ impact }: { impact: Impact }) {
  return (
    <span
      role='img'
      aria-label={IMPACT_WORDS[impact]}
      title={IMPACT_WORDS[impact]}
      className='flex h-3.5 shrink-0 items-end gap-0.5'
    >
      {IMPACTS.map((place) => (
        <span
          key={place}
          className={barClassOf(place, impact)}
          style={{ height: 4 + place * 3 }}
        />
      ))}
    </span>
  );
}

type ReleaseFigureProps = {
  label: string;
  value: string;
};

function ReleaseFigure({ label, value }: ReleaseFigureProps) {
  return (
    <div>
      <dt className='text-muted-foreground text-xs'>{label}</dt>
      <dd className='text-[13px] font-medium tabular-nums'>{value}</dd>
    </div>
  );
}

type ReleaseRowProps = {
  release: Release;
  isOpen: boolean;
  isReminded: boolean;
  onToggle: () => void;
  onRemind: () => void;
};

function ReleaseRow({
  release,
  isOpen,
  isReminded,
  onToggle,
  onRemind,
}: ReleaseRowProps) {
  const isOut = release.actual !== undefined;

  return (
    <li>
      <div className='flex items-center gap-1'>
        <button
          type='button'
          aria-expanded={isOpen}
          className={ROW_BUTTON}
          onClick={onToggle}
        >
          <span className='text-muted-foreground w-10 shrink-0 text-xs tabular-nums'>
            {release.time}
          </span>
          <ImpactMark impact={release.impact} />
          <span className='flex min-w-0 flex-1 flex-col'>
            <span className='truncate text-[13px] font-medium'>
              {release.title}
            </span>
            <span className='text-muted-foreground truncate text-xs'>
              {release.region}
            </span>
          </span>
          {isOut && (
            <span className='text-[13px] font-medium tabular-nums'>
              {release.actual}
            </span>
          )}
          <ChevronDownIcon className={cn(CHEVRON, isOpen && 'rotate-180')} />
        </button>
        <Button
          variant='ghost'
          size='icon-sm'
          disabled={isOut}
          aria-pressed={isReminded}
          aria-label={reminderLabelOf(isReminded, release.title)}
          onClick={onRemind}
        >
          {isReminded ? (
            <BellIcon className='text-primary size-3.5' />
          ) : (
            <BellOffIcon className='text-muted-foreground size-3.5' />
          )}
        </Button>
      </div>
      <AnimatedSize>
        {isOpen && (
          <dl className={FIGURES}>
            <ReleaseFigure label='Previous' value={release.previous} />
            <ReleaseFigure label='Expected' value={release.expected} />
            <ReleaseFigure
              label='Actual'
              value={release.actual ?? 'Not out yet'}
            />
          </dl>
        )}
      </AnimatedSize>
    </li>
  );
}

const FIRST_OPEN: readonly number[] = [1];

const FIRST_REMINDERS: readonly number[] = [4];

export default function Trading17() {
  const [least, setLeast] = useState<Least>('1');
  const [open, setOpen] = useState(FIRST_OPEN);
  const [reminders, setReminders] = useState(FIRST_REMINDERS);
  const [spoken, setSpoken] = useState('');

  const remind = ({ id, title }: Release) => {
    const next = toggled(reminders, id);
    setReminders(next);
    setSpoken(reminderSpokenOf(next.includes(id), title));
  };

  return (
    <Panel title='Economic calendar' note={ILLUSTRATIVE} className='max-w-lg'>
      <div className='px-4 pb-2'>
        <Segments
          value={least}
          segments={IMPACT_SEGMENTS}
          label='Smallest impact shown'
          className='w-full'
          onValueChange={setLeast}
        />
      </div>
      {DAYS.map((day) => {
        const releases = releasesOn(day, least);
        return (
          <section key={day} aria-label={day} className='px-2 pt-2'>
            <h4 className='text-muted-foreground px-2 pb-1 text-xs font-medium'>
              {day}
            </h4>
            <ul className='flex flex-col'>
              {releases.map((release) => (
                <ReleaseRow
                  key={release.id}
                  release={release}
                  isOpen={open.includes(release.id)}
                  isReminded={reminders.includes(release.id)}
                  onToggle={() => setOpen(toggled(open, release.id))}
                  onRemind={() => remind(release)}
                />
              ))}
              {releases.length === 0 && (
                <li className='text-muted-foreground px-2 py-3 text-[13px]'>
                  Nothing this heavy planned
                </li>
              )}
            </ul>
          </section>
        );
      })}
      <p className='text-muted-foreground flex items-center gap-2 px-4 py-3 text-xs'>
        <CalendarIcon className='size-3.5' />
        {countWordsOf(reminders.length)}
      </p>
      <LiveRegion message={spoken} />
    </Panel>
  );
}
