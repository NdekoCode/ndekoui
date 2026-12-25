'use client';

import { useState } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Fold } from '@/registry/ndeko/ui/chat-motion';
import { Switch } from '@/registry/ndeko/ui/switch';

import { BAR, CARD, FACT_NAME, msTextOf } from './_parts/looks';

type Measure = {
  name: string;
  before: number;
  after: number;
  unit?: string;
};

type Step = {
  name: string;
  before: number | null;
  after: number | null;
  note: string;
};

type Change = 'same' | 'faster' | 'slower' | 'gone' | 'new';

const MEASURES: Measure[] = [
  { name: 'Time', before: 18.4, after: 11.2, unit: 's' },
  { name: 'Tokens', before: 9.6, after: 7.1, unit: 'k' },
  { name: 'Tool calls', before: 6, after: 4 },
  { name: 'Stops missed', before: 1, after: 2 },
];

const STEPS: Step[] = [
  {
    name: 'Read the request',
    before: 2100,
    after: 2050,
    note: 'The same words came back both times.',
  },
  {
    name: 'List the orders',
    before: 640,
    after: 660,
    note: 'The same 41 orders.',
  },
  {
    name: 'Measure the roads, all at once',
    before: 3000,
    after: null,
    note: 'It failed in the first run. The second run knows the limit.',
  },
  {
    name: 'Measure the roads in two halves',
    before: 2600,
    after: 2400,
    note: 'The same 820 distances.',
  },
  {
    name: 'Order the stops',
    before: 5700,
    after: 3100,
    note: 'The second run skipped the opening hours of two customers.',
  },
  {
    name: 'Check the opening hours',
    before: null,
    after: 900,
    note: 'New in the second run, it found two stops that would be missed.',
  },
  {
    name: 'Write the summary',
    before: 3200,
    after: 2100,
    note: 'Shorter, and it names the two missed stops.',
  },
];

const FIRST_OPEN = 'Order the stops';

const LONGEST_MS = 5700;

const SMALL_CHANGE = 0.1;

const ROW =
  'hover:bg-foreground/[0.03] focus-visible:inset-ring-ring/40 grid w-full cursor-pointer grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-4 py-3 text-left outline-none transition-colors duration-150 focus-visible:inset-ring-2 sm:grid-cols-[13rem_1fr_5rem]';

const TRACK_FILL = 'block h-1.5 origin-left rounded-full';

const CHANGE_VARIANT = {
  same: 'outline',
  faster: 'success',
  slower: 'warning',
  gone: 'secondary',
  new: 'info',
} as const;

function ratioOf(before: number, after: number) {
  return after / before - 1;
}

function changeOf({ before, after }: Step): Change {
  if (before === null) {
    return 'new';
  }
  if (after === null) {
    return 'gone';
  }
  const ratio = ratioOf(before, after);
  if (Math.abs(ratio) < SMALL_CHANGE) {
    return 'same';
  }
  if (ratio < 0) {
    return 'faster';
  }
  return 'slower';
}

function percentTextOf(before: number, after: number) {
  const percent = Math.round(ratioOf(before, after) * 100);
  if (percent > 0) {
    return `+${percent}%`;
  }
  return `${percent}%`;
}

function changeTextOf({ before, after }: Step) {
  if (before === null) {
    return 'New';
  }
  if (after === null) {
    return 'Gone';
  }
  return percentTextOf(before, after);
}

function barStyleOf(time: number | null) {
  const shown = time ?? 0;
  const width = (shown / LONGEST_MS) * 100;
  return { width: `${width.toFixed(1)}%` };
}

function timeTextOf(time: number | null) {
  if (time === null) {
    return 'Absent';
  }
  return msTextOf(time);
}

function measureTextOf(value: number, unit?: string) {
  if (!unit) {
    return String(value);
  }
  return `${value} ${unit}`;
}

function measureClassOf({ before, after }: Measure) {
  if (after <= before) {
    return 'text-success-foreground text-xs font-medium tabular-nums';
  }
  return 'text-destructive-ink text-xs font-medium tabular-nums';
}

function shownStepsOf(isChangesOnly: boolean) {
  if (!isChangesOnly) {
    return STEPS;
  }
  return STEPS.filter((step) => changeOf(step) !== 'same');
}

export default function Trace06() {
  const [isChangesOnly, setIsChangesOnly] = useState(true);
  const [open, setOpen] = useState<string | null>(FIRST_OPEN);

  const toggle = (name: string) => {
    if (open === name) {
      setOpen(null);
      return;
    }
    setOpen(name);
  };

  return (
    <section aria-label='Two runs compared' className={cn(CARD, 'max-w-3xl')}>
      <header className={BAR}>
        <h3 className='text-sm font-medium'>Run 18 and run 19</h3>
        <ul
          aria-hidden='true'
          className='text-muted-foreground flex gap-3 text-xs'
        >
          <li className='flex items-center gap-1.5'>
            <span className='bg-foreground/25 size-2 rounded-full' />
            Run 18
          </li>
          <li className='flex items-center gap-1.5'>
            <span className='bg-primary size-2 rounded-full' />
            Run 19
          </li>
        </ul>
        <label className='ml-auto flex cursor-pointer items-center gap-2 text-xs'>
          Changes only
          <Switch checked={isChangesOnly} onCheckedChange={setIsChangesOnly} />
        </label>
      </header>
      <dl className='hairline-b border-border grid grid-cols-2 gap-x-4 gap-y-4 p-4 sm:grid-cols-4'>
        {MEASURES.map((measure) => (
          <div key={measure.name} className='flex flex-col'>
            <dt className={FACT_NAME}>{measure.name}</dt>
            <dd className='flex items-baseline gap-2'>
              <span className='text-lg font-semibold tabular-nums'>
                {measureTextOf(measure.after, measure.unit)}
              </span>
              <span className={measureClassOf(measure)}>
                {percentTextOf(measure.before, measure.after)}
              </span>
            </dd>
            <dd className='text-muted-foreground text-xs tabular-nums'>
              {`was ${measureTextOf(measure.before, measure.unit)}`}
            </dd>
          </div>
        ))}
      </dl>
      <ol aria-label='Steps' className='flex flex-col'>
        {shownStepsOf(isChangesOnly).map((step) => (
          <li
            key={step.name}
            className='hairline-b border-border transition-opacity duration-200 last:border-b-0 starting:opacity-0'
          >
            <button
              type='button'
              aria-expanded={open === step.name}
              className={ROW}
              onClick={() => toggle(step.name)}
            >
              <span className='text-[13px] font-medium text-pretty'>
                {step.name}
              </span>
              <span className='col-span-2 flex flex-col gap-1 max-sm:order-3 sm:col-span-1'>
                <span className='flex items-center gap-2'>
                  <span className='flex-1'>
                    <span
                      className={cn(TRACK_FILL, 'bg-foreground/25')}
                      style={barStyleOf(step.before)}
                    />
                  </span>
                  <span className='text-muted-foreground w-14 text-right text-xs tabular-nums'>
                    {timeTextOf(step.before)}
                  </span>
                </span>
                <span className='flex items-center gap-2'>
                  <span className='flex-1'>
                    <span
                      className={cn(TRACK_FILL, 'bg-primary')}
                      style={barStyleOf(step.after)}
                    />
                  </span>
                  <span className='w-14 text-right text-xs tabular-nums'>
                    {timeTextOf(step.after)}
                  </span>
                </span>
              </span>
              <span className='flex justify-end'>
                <Badge variant={CHANGE_VARIANT[changeOf(step)]}>
                  {changeTextOf(step)}
                </Badge>
              </span>
            </button>
            <Fold open={open === step.name}>
              <p className='text-muted-foreground px-4 pb-3 text-[13px] text-pretty'>
                {step.note}
              </p>
            </Fold>
          </li>
        ))}
      </ol>
      <p className='text-muted-foreground hairline-t border-border px-4 py-2.5 text-xs'>
        Illustrative figures
      </p>
    </section>
  );
}
