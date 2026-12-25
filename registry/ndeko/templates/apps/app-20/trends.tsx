'use client';

import { cn } from '@/registry/ndeko/lib/utils';

import { trendOf, type JournalProps, type TrendBar } from './model';

const METRIC =
  'focus-visible:ring-ring/25 h-8 shrink-0 cursor-pointer rounded-full px-3 text-[13px] font-medium whitespace-nowrap outline-none transition-colors duration-150 focus-visible:ring-[3px]';

const COLUMN =
  'block h-full w-full max-w-9 origin-bottom rounded-t-md transition-[transform,background-color] duration-300 ease-(--ease-out-strong) motion-reduce:transition-none';

function metricLookOf(isShown: boolean) {
  if (isShown) {
    return 'bg-foreground/[0.07]';
  }
  return 'text-muted-foreground hover:bg-foreground/5';
}

function columnLookOf(isMet: boolean) {
  if (isMet) {
    return 'bg-primary';
  }
  return 'bg-primary/35';
}

type MetricButtonProps = {
  label: string;
  isShown: boolean;
  onShow: () => void;
};

function MetricButton({ label, isShown, onShow }: MetricButtonProps) {
  return (
    <button
      type='button'
      aria-pressed={isShown}
      onClick={onShow}
      className={cn(METRIC, metricLookOf(isShown))}
    >
      {label}
    </button>
  );
}

type ColumnProps = {
  bar: TrendBar;
};

function Column({ bar }: ColumnProps) {
  const height = { transform: `scaleY(${bar.share.toFixed(3)})` };

  return (
    <li className='group relative flex h-full min-w-0 flex-1 flex-col items-center'>
      <span
        aria-hidden='true'
        className='bg-popover text-popover-foreground hairline-ring ring-border pointer-events-none absolute -top-7 z-10 rounded-md px-2 py-1 text-xs whitespace-nowrap tabular-nums opacity-0 transition-opacity duration-150 group-hover:opacity-100'
      >
        {bar.value}
      </span>
      <span className='sr-only'>
        {bar.name}, {bar.value}
      </span>
      <span
        aria-hidden='true'
        className='flex min-h-0 w-full flex-1 justify-center'
      >
        <span className={cn(COLUMN, columnLookOf(bar.isMet))} style={height} />
      </span>
      <span
        aria-hidden='true'
        className='text-muted-foreground h-6 pt-1.5 text-xs'
      >
        {bar.name.charAt(0)}
      </span>
    </li>
  );
}

type GoalLineProps = {
  target: number;
  share: number;
};

function GoalLine({ target, share }: GoalLineProps) {
  const percent = share * 100;

  return (
    <div
      aria-hidden='true'
      className='pointer-events-none absolute inset-x-0 top-0 bottom-6 z-10'
    >
      <div
        className='border-foreground/25 absolute inset-x-0 border-t border-dashed'
        style={{ bottom: `${percent.toFixed(1)}%` }}
      >
        <span className='bg-card text-muted-foreground absolute -top-2 right-0 pl-2 text-xs tabular-nums'>
          Goal {target}
        </span>
      </div>
    </div>
  );
}

export function Trends({ journal, setJournal }: JournalProps) {
  const { habits, metric } = journal;
  const { bars, average, change, target, targetShare } = trendOf(journal);

  function show(next: number | null) {
    setJournal((current) => ({ ...current, metric: next }));
  }

  return (
    <section
      aria-label='Trends'
      className='bg-card hairline-ring ring-border flex flex-col gap-5 rounded-xl p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)]'
    >
      <div
        role='group'
        aria-label='What to show'
        className='-mx-1 flex flex-wrap gap-1 p-1'
      >
        <MetricButton
          label='Sleep'
          isShown={metric === null}
          onShow={() => show(null)}
        />
        {habits.map((habit, index) => (
          <MetricButton
            key={habit.kind}
            label={habit.name}
            isShown={metric === index}
            onShow={() => show(index)}
          />
        ))}
      </div>
      <div>
        <p className='text-2xl font-semibold tabular-nums'>{average}</p>
        <p className='text-muted-foreground text-[13px]'>
          A day on average, last 7 days. {change}.
        </p>
      </div>
      <div className='relative mt-4 h-56'>
        {target !== undefined && (
          <GoalLine target={target} share={targetShare} />
        )}
        <ol aria-label='Last 14 days' className='flex h-full gap-1 @3xl:gap-2'>
          {bars.map((bar) => (
            <Column key={bar.date} bar={bar} />
          ))}
        </ol>
      </div>
    </section>
  );
}
