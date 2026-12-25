'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/registry/ndeko/ui/button';
import { Progress, ProgressLabel } from '@/registry/ndeko/ui/progress';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from '@/registry/ndeko/ui/sidebar';

import {
  BrandRow,
  DemoFrame,
  PageButton,
  PageView,
  PersonFace,
} from './_parts/demo';
import { pageOf, pagesOf } from './_parts/pages';

const MAIN = ['inbox', 'tasks', 'orders', 'customers', 'reports'];

const TRIAL_DAYS = 14;

const PARCEL_LIMIT = 500;

type TrialStage = 'fresh' | 'ending' | 'over';

type Stage = TrialStage | 'paid';

type Trial = {
  daysLeft: number;
  parcels: number;
  title: string;
  hint: string;
  color: string;
};

const TRIALS: Record<TrialStage, Trial> = {
  fresh: {
    daysLeft: 11,
    parcels: 86,
    title: '11 days left',
    hint: 'Trial of the Team plan',
    color: 'var(--primary)',
  },
  ending: {
    daysLeft: 1,
    parcels: 462,
    title: '1 day left',
    hint: 'Trial of the Team plan',
    color: 'var(--warning)',
  },
  over: {
    daysLeft: 0,
    parcels: 500,
    title: 'Your trial is over',
    hint: 'Your data is safe for 30 days',
    color: 'var(--destructive)',
  },
};

const STAGES: Segment<Stage>[] = [
  { value: 'fresh', label: 'Day 3' },
  { value: 'ending', label: 'Day 13' },
  { value: 'over', label: 'Ended' },
  { value: 'paid', label: 'Paid' },
];

function dashOf(days: number) {
  const drawn = (days / TRIAL_DAYS) * 100;
  return `${drawn} 100`;
}

const CARD =
  'surface-raised flex flex-col gap-3 rounded-lg p-3 transition-opacity duration-200 starting:opacity-0 motion-reduce:transition-none';

const RING = 'size-8 shrink-0 -rotate-90';

const RING_ARC =
  'transition-[stroke-dasharray,stroke] duration-300 ease-(--ease-out-strong) motion-reduce:transition-none';

const STAGE_BAR =
  'bg-foreground/[0.03] mx-4 mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg p-3';

type DayRingProps = {
  trial: Trial;
};

function DayRing({ trial }: DayRingProps) {
  return (
    <svg viewBox='0 0 32 32' aria-hidden='true' className={RING}>
      <circle
        cx='16'
        cy='16'
        r='13'
        fill='none'
        stroke='currentColor'
        strokeOpacity='0.1'
        strokeWidth='4'
      />
      <circle
        cx='16'
        cy='16'
        r='13'
        fill='none'
        strokeWidth='4'
        pathLength='100'
        strokeDasharray={dashOf(trial.daysLeft)}
        style={{ stroke: trial.color }}
        className={RING_ARC}
      />
    </svg>
  );
}

type TrialCardProps = {
  trial: Trial;
  onUpgrade: () => void;
};

function TrialCard({ trial, onUpgrade }: TrialCardProps) {
  return (
    <div className={CARD}>
      <div className='flex items-center gap-2.5'>
        <DayRing trial={trial} />
        <div className='min-w-0'>
          <p className='truncate text-[13px] font-medium'>{trial.title}</p>
          <p className='text-muted-foreground truncate text-xs'>{trial.hint}</p>
        </div>
      </div>
      <Progress value={trial.parcels} max={PARCEL_LIMIT}>
        <div className='flex w-full items-center justify-between gap-2'>
          <ProgressLabel className='text-xs'>Parcels</ProgressLabel>
          <span className='text-muted-foreground text-xs tabular-nums'>
            {trial.parcels} of {PARCEL_LIMIT}
          </span>
        </div>
      </Progress>
      <Button className='w-full' onClick={onUpgrade}>
        Upgrade
      </Button>
    </div>
  );
}

export default function Sidebar11() {
  const [active, setActive] = useState('orders');
  const [stage, setStage] = useState<Stage>('fresh');

  function upgrade() {
    setStage('paid');
    toast.success('Halden is now on the Team plan');
  }

  return (
    <DemoFrame>
      <SidebarProvider contained breakpoint='compact' className='h-full'>
        <Sidebar label='Halden navigation'>
          <SidebarHeader>
            <BrandRow name='Halden' />
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarMenu>
                {pagesOf(MAIN).map((page) => (
                  <PageButton
                    key={page.id}
                    page={page}
                    active={active}
                    onOpen={setActive}
                  />
                ))}
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter>
            {stage === 'paid' && (
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton size='lg'>
                    <PersonFace name='Naomi Adler' hint='Team plan' />
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            )}
            {stage !== 'paid' && (
              <TrialCard trial={TRIALS[stage]} onUpgrade={upgrade} />
            )}
          </SidebarFooter>
        </Sidebar>
        <SidebarInset>
          <PageView page={pageOf(active)} />
          <div className={STAGE_BAR}>
            <p className='text-muted-foreground text-xs'>
              Illustrative trial, choose a moment
            </p>
            <Segments
              label='Moment of the trial'
              value={stage}
              segments={STAGES}
              onValueChange={setStage}
            />
          </div>
        </SidebarInset>
      </SidebarProvider>
    </DemoFrame>
  );
}
