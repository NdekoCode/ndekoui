'use client';

import { useState } from 'react';

import {
  BriefcaseIcon,
  CalendarIcon,
  GaugeIcon,
  type Icon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Segments } from '@/registry/ndeko/ui/segments';
import { Wash } from '@/registry/ndeko/ui/wash';

import {
  FIGURES,
  JOBS,
  PRODUCT_NAME,
  SHIFTS,
  VIEWS,
  WEEK,
  type View,
} from './data';

const PANEL =
  'flex flex-col gap-4 transition-[opacity,translate] duration-200 ease-(--ease-out-strong) starting:translate-y-2 starting:opacity-0 motion-reduce:starting:translate-y-0';

const TILE = 'bg-foreground/[0.035] rounded-lg p-3.5';

const VIEW_ICONS: Record<View, Icon> = {
  Overview: GaugeIcon,
  Schedule: CalendarIcon,
  Jobs: BriefcaseIcon,
};

const STATUS_VARIANTS = {
  'On site': 'info',
  Planned: 'secondary',
  Done: 'success',
} as const;

const SEGMENTS = VIEWS.map((view) => ({ value: view, label: view }));

function navToneOf(isActive: boolean) {
  if (isActive) {
    return 'bg-foreground/[0.06] text-foreground font-medium';
  }
  return 'text-muted-foreground';
}

function OverviewPanel() {
  return (
    <div className={PANEL}>
      <div className='grid grid-cols-3 gap-3'>
        {FIGURES.map((figure) => (
          <div key={figure.label} className={TILE}>
            <p className='text-muted-foreground text-xs'>{figure.label}</p>
            <p className='mt-1 text-xl font-semibold tabular-nums'>
              {figure.value}
            </p>
          </div>
        ))}
      </div>
      <div className={TILE}>
        <p className='text-[13px] font-medium'>Crew hours booked</p>
        <div className='mt-4 flex h-44 items-end gap-3'>
          {WEEK.map((load) => (
            <div
              key={load.day}
              className='flex h-full flex-1 flex-col justify-end gap-2'
            >
              <span
                style={{ height: `${load.share}%` }}
                className='bg-primary/70 rounded-sm'
              />
              <span className='text-muted-foreground text-center text-xs'>
                {load.day}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SchedulePanel() {
  return (
    <div className={PANEL}>
      {SHIFTS.map((shift) => (
        <div key={shift.crew} className='flex items-center gap-4'>
          <span className='text-muted-foreground w-24 shrink-0 text-xs'>
            {shift.crew}
          </span>
          <div className='bg-foreground/[0.035] relative h-12 flex-1 rounded-lg'>
            <span
              style={{ left: `${shift.start}%`, width: `${shift.length}%` }}
              className='bg-primary/15 text-primary-ink absolute inset-y-1.5 flex items-center truncate rounded-md px-2.5 text-xs font-medium'
            >
              {shift.job}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

function JobsPanel() {
  return (
    <div className={PANEL}>
      {JOBS.map((job) => (
        <div
          key={job.title}
          className='bg-foreground/[0.035] flex items-center gap-3 rounded-lg p-3'
        >
          <Avatar seed={job.owner} />
          <div className='min-w-0 flex-1'>
            <p className='truncate text-[13px] font-medium'>{job.title}</p>
            <p className='text-muted-foreground text-xs'>{job.owner}</p>
          </div>
          <Badge variant={STATUS_VARIANTS[job.status]}>{job.status}</Badge>
        </div>
      ))}
    </div>
  );
}

type NavItemProps = {
  view: View;
  isActive: boolean;
};

function NavItem({ view, isActive }: NavItemProps) {
  const ViewIcon = VIEW_ICONS[view];

  return (
    <span
      className={cn(
        'flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] transition-colors duration-150',
        navToneOf(isActive)
      )}
    >
      <ViewIcon className='size-4' />
      {view}
    </span>
  );
}

export function ProductPreview() {
  const [view, setView] = useState<View>('Overview');

  return (
    <aside
      aria-label={`A look at ${PRODUCT_NAME}`}
      className='bg-foreground/[0.03] relative isolate hidden min-h-[44rem] overflow-hidden rounded-2xl lg:flex lg:flex-col lg:justify-between'
    >
      <Wash shape='cover' />
      <div className='max-w-md p-10'>
        <p className='text-xl font-semibold text-balance'>
          Every crew, job and quote of the week on one board
        </p>
      </div>
      <div
        aria-hidden='true'
        className='pointer-events-none absolute top-40 left-14 w-[50rem] select-none [perspective:1800px]'
      >
        <div className='bg-card hairline-ring ring-border flex h-[33rem] origin-top-left [transform:rotateX(14deg)_rotateY(-16deg)_rotateZ(5deg)] overflow-hidden rounded-xl shadow-xl shadow-black/8'>
          <div className='bg-sidebar flex w-44 shrink-0 flex-col gap-1 p-3'>
            <p className='px-2.5 pt-1 pb-3 text-[13px] font-semibold'>
              {PRODUCT_NAME}
            </p>
            {VIEWS.map((item) => (
              <NavItem key={item} view={item} isActive={item === view} />
            ))}
          </div>
          <div className='flex min-w-0 flex-1 flex-col gap-5 p-6'>
            <p className='text-sm font-semibold'>{view}</p>
            {view === 'Overview' && <OverviewPanel />}
            {view === 'Schedule' && <SchedulePanel />}
            {view === 'Jobs' && <JobsPanel />}
          </div>
        </div>
      </div>
      <div className='from-background/90 relative flex items-center justify-between gap-4 bg-linear-to-t to-transparent p-6'>
        <Segments
          value={view}
          segments={SEGMENTS}
          onValueChange={setView}
          label='Part of the app shown'
          className='bg-card'
        />
        <p className='text-muted-foreground text-xs'>Illustrative figures</p>
      </div>
    </aside>
  );
}
