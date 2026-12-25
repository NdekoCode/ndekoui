'use client';

import { CheckIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Swap } from '@/registry/ndeko/ui/chat-motion';

import { STAGES, stageIndexOf, type Step, type Way } from './data';

const DOT =
  'flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-medium tabular-nums transition-colors duration-200';

function dotToneOf(index: number, current: number) {
  if (index < current) {
    return 'bg-success/10 text-success-foreground';
  }
  if (index === current) {
    return 'bg-primary text-primary-foreground';
  }
  return 'bg-foreground/[0.04] text-muted-foreground';
}

function labelToneOf(isCurrent: boolean) {
  if (isCurrent) {
    return 'text-foreground font-medium';
  }
  return 'text-muted-foreground';
}

function currentMarkOf(isCurrent: boolean) {
  if (isCurrent) {
    return 'step';
  }
  return undefined;
}

function shortLineOf(current: number, stages: string[]) {
  if (current === stages.length) {
    return 'All done';
  }
  return `Step ${current + 1} of ${stages.length}, ${stages[current]}`;
}

type StageRailProps = {
  step: Step;
  way: Way;
};

export function StageRail({ step, way }: StageRailProps) {
  const stages = STAGES[way];
  const current = stageIndexOf(step, way);

  return (
    <>
      <p className='text-muted-foreground text-xs tabular-nums lg:hidden'>
        {shortLineOf(current, stages)}
      </p>
      <ol aria-label='Setup progress' className='hidden flex-col gap-5 lg:flex'>
        {stages.map((label, index) => {
          const isPast = index < current;
          const isCurrent = index === current;
          return (
            <li
              key={label}
              aria-current={currentMarkOf(isCurrent)}
              className='flex items-center gap-3'
            >
              <span
                aria-hidden='true'
                className={cn(DOT, dotToneOf(index, current))}
              >
                <Swap swapKey={String(isPast)}>
                  {isPast && <CheckIcon className='size-3.5' />}
                  {!isPast && index + 1}
                </Swap>
              </span>
              <span
                className={cn(
                  'text-[13px] transition-colors duration-200',
                  labelToneOf(isCurrent)
                )}
              >
                {label}
              </span>
            </li>
          );
        })}
      </ol>
    </>
  );
}
