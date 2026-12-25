'use client';

import { useState } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Slider } from '@/registry/ndeko/ui/slider';

import { GanttChart } from './_parts/chart';
import {
  dayText,
  earliestStart,
  planNamed,
  plansBefore,
  replaced,
  type Plan,
} from './_parts/plan';

const FRAME =
  'bg-background hairline-ring ring-border flex w-full min-w-0 max-w-4xl flex-col gap-3 rounded-2xl p-3';

const STONE =
  'bg-card hairline-ring ring-border focus-visible:ring-ring flex w-full cursor-pointer items-center gap-2.5 rounded-xl p-2.5 text-start transition-colors duration-150 outline-none hover:bg-foreground/[0.02] focus-visible:ring-2';

const GEM =
  'bg-foreground/15 size-3 shrink-0 rotate-45 rounded-[2px] transition-colors duration-200';

const FIRST_DAY = '2027-03-01';

const DAYS = 84;

const TODAY = 36;

const WHOLE = 100;

const FIRST_PLANS: readonly Plan[] = [
  {
    id: 'rules',
    name: 'Write the rules',
    color: 'var(--series-1)',
    start: 0,
    length: 18,
    progress: 100,
  },
  {
    id: 'tests',
    name: 'Test with six groups',
    color: 'var(--series-1)',
    start: 14,
    length: 20,
    progress: 80,
  },
  {
    id: 'frozen',
    name: 'Rules are final',
    color: 'var(--series-1)',
    start: 34,
    length: 1,
    progress: 0,
    isMilestone: true,
    after: ['rules', 'tests'],
  },
  {
    id: 'cards',
    name: 'Draw 54 cards',
    color: 'var(--series-5)',
    start: 20,
    length: 26,
    progress: 45,
  },
  {
    id: 'box',
    name: 'Box and booklet',
    color: 'var(--series-5)',
    start: 34,
    length: 14,
    progress: 5,
  },
  {
    id: 'files',
    name: 'Files to the printer',
    color: 'var(--series-5)',
    start: 50,
    length: 1,
    progress: 0,
    isMilestone: true,
    after: ['cards', 'box'],
  },
  {
    id: 'print',
    name: 'Print 500 copies',
    color: 'var(--series-2)',
    start: 51,
    length: 24,
    progress: 0,
    after: ['files'],
  },
  {
    id: 'launch',
    name: 'Evening at the shop',
    color: 'var(--series-2)',
    start: 78,
    length: 1,
    progress: 0,
    isMilestone: true,
    after: ['print'],
  },
];

const PACES = {
  waiting: { label: 'Not started', tone: 'secondary' },
  behind: { label: 'Behind', tone: 'warning' },
  onTrack: { label: 'On track', tone: 'info' },
  finished: { label: 'Finished', tone: 'success' },
} as const;

function expectedOf(plan: Plan) {
  const elapsed = Math.max(TODAY - plan.start, 0);
  const passed = Math.min(elapsed, plan.length);
  return Math.round((passed / plan.length) * WHOLE);
}

function paceOf(plan: Plan) {
  if (plan.progress >= WHOLE) {
    return PACES.finished;
  }
  if (plan.progress < expectedOf(plan)) {
    return PACES.behind;
  }
  if (plan.progress === 0) {
    return PACES.waiting;
  }
  return PACES.onTrack;
}

function neededProgressOf(plans: readonly Plan[], stone: Plan) {
  const progress = plansBefore(plans, stone).map((plan) => plan.progress);
  return Math.min(WHOLE, ...progress);
}

function stoneTextOf(plans: readonly Plan[], stone: Plan, isReached: boolean) {
  const date = dayText(FIRST_DAY, stone.start);
  if (isReached) {
    return `Reached, planned for ${date}`;
  }
  if (TODAY > stone.start) {
    return `Was due on ${date}`;
  }
  const spare = stone.start - earliestStart(plans, stone);
  return `${date}, ${countOf(spare, 'day')} of margin`;
}

function gemStyleOf(stone: Plan, isReached: boolean) {
  if (!isReached) {
    return undefined;
  }
  return { background: stone.color };
}

type ProgressPanelProps = {
  plan: Plan;
  onProgress: (progress: number) => void;
};

function ProgressPanel({ plan, onProgress }: ProgressPanelProps) {
  const pace = paceOf(plan);

  return (
    <div className='bg-card hairline-ring ring-border flex flex-col gap-3 rounded-xl p-3'>
      <div className='flex items-center justify-between gap-2'>
        <p className='truncate text-[13px] font-medium'>{plan.name}</p>
        <Badge variant={pace.tone}>{pace.label}</Badge>
      </div>
      <Slider
        value={plan.progress}
        step={5}
        thumbLabels={['Progress of the selected work']}
        onValueChange={(progress) => onProgress(Number(progress))}
      />
      <p className='text-muted-foreground text-xs tabular-nums'>
        {plan.progress}% done, {expectedOf(plan)}% planned by today
      </p>
    </div>
  );
}

type StoneProps = {
  stone: Plan;
  plans: readonly Plan[];
  isSelected: boolean;
  onSelect: () => void;
};

function Stone({ stone, plans, isSelected, onSelect }: StoneProps) {
  const progress = neededProgressOf(plans, stone);
  const isReached = progress === WHOLE;

  return (
    <li>
      <button
        type='button'
        aria-pressed={isSelected}
        className={cn(STONE, isSelected && 'ring-primary/50')}
        onClick={onSelect}
      >
        <span
          aria-hidden='true'
          style={gemStyleOf(stone, isReached)}
          className={GEM}
        />
        <span className='min-w-0 flex-1'>
          <span className='block truncate text-[13px] font-medium'>
            {stone.name}
          </span>
          <span className='text-muted-foreground block truncate text-xs tabular-nums'>
            {stoneTextOf(plans, stone, isReached)}
          </span>
        </span>
        <span className='text-xs tabular-nums'>{progress}%</span>
      </button>
    </li>
  );
}

export default function Gantt04() {
  const [plans, setPlans] = useState(FIRST_PLANS);
  const [selected, setSelected] = useState('tests');
  const stones = plans.filter((plan) => plan.isMilestone);
  const work = plans.filter((plan) => !plan.isMilestone);
  const shown = planNamed(work, selected);

  return (
    <section aria-label='Board game plan' className={FRAME}>
      <div className='px-1'>
        <h3 className='text-sm font-medium'>Lanterns, a board game</h3>
        <p className='text-muted-foreground text-xs tabular-nums'>
          Today is {dayText(FIRST_DAY, TODAY)}
        </p>
      </div>
      <GanttChart
        label='Work and milestones'
        plans={plans}
        firstDay={FIRST_DAY}
        days={DAYS}
        today={TODAY}
        selected={selected}
        onSelect={setSelected}
      />
      <div className='grid items-start gap-3 md:grid-cols-2'>
        {shown && (
          <ProgressPanel
            plan={shown}
            onProgress={(progress) =>
              setPlans(replaced(plans, { ...shown, progress }))
            }
          />
        )}
        {!shown && (
          <p className='text-muted-foreground p-3 text-[13px] text-pretty'>
            A milestone is reached when the work before it is finished. Select a
            bar to update its progress.
          </p>
        )}
        <ul aria-label='Milestones' className='flex flex-col gap-2'>
          {stones.map((stone) => (
            <Stone
              key={stone.id}
              stone={stone}
              plans={plans}
              isSelected={selected === stone.id}
              onSelect={() => setSelected(stone.id)}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}
