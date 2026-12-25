'use client';

import { useEffect, useEffectEvent } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import { Progress } from '@/registry/ndeko/ui/progress';

const CARD =
  'bg-card hairline-ring ring-border flex w-full min-w-0 flex-col gap-4 rounded-xl p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)] sm:p-5';

const HEAD = 'flex flex-wrap items-start justify-between gap-x-4 gap-y-2';

const NOTE = 'text-muted-foreground text-xs text-pretty';

export const WELL = 'bg-foreground/[0.03] rounded-lg';

export const HINT = 'text-muted-foreground text-xs';

export const ENTER =
  'transition-[opacity,translate] duration-200 ease-(--ease-out-strong) starting:translate-y-1 starting:opacity-0 motion-reduce:translate-y-0 motion-reduce:transition-opacity';

export const PICK =
  'focus-visible:ring-ring/25 rounded-md text-left outline-none transition-[background-color,opacity,scale] duration-150 focus-visible:ring-[3px] active:scale-[0.99] motion-reduce:active:scale-100';

type PanelCardProps = {
  title: string;
  hint?: string;
  note?: string;
  className?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
};

export function PanelCard({
  title,
  hint,
  note,
  className,
  action,
  children,
}: PanelCardProps) {
  return (
    <section aria-label={title} className={cn(CARD, className)}>
      <div className={HEAD}>
        <div className='flex min-w-0 flex-col gap-0.5'>
          <h3 className='text-sm font-medium text-balance'>{title}</h3>
          {hint && <p className={NOTE}>{hint}</p>}
        </div>
        {action}
      </div>
      {children}
      {note && <p className={NOTE}>{note}</p>}
    </section>
  );
}

type MeterProps = {
  value: number;
  label: string;
  className?: string;
};

export function Meter({ value, label, className }: MeterProps) {
  return <Progress value={value} aria-label={label} className={className} />;
}

export function useSteps(
  isRunning: boolean,
  stepMs: number,
  onStep: () => void
) {
  const step = useEffectEvent(onStep);

  useEffect(() => {
    if (!isRunning) {
      return;
    }
    const timer = setInterval(() => step(), stepMs);
    return () => clearInterval(timer);
  }, [isRunning, stepMs]);
}

export function useDelay(
  isWaiting: boolean,
  delayMs: number,
  onEnd: () => void
) {
  const end = useEffectEvent(onEnd);

  useEffect(() => {
    if (!isWaiting) {
      return;
    }
    const timer = setTimeout(() => end(), delayMs);
    return () => clearTimeout(timer);
  }, [isWaiting, delayMs]);
}

export function focusOnMount(element: HTMLElement | null) {
  element?.focus();
}

export function singleValueOf(value: number | readonly number[]) {
  if (typeof value === 'number') {
    return value;
  }
  return value[0];
}
