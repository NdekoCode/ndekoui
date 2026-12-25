'use client';

import { useEffect, useEffectEvent, useState } from 'react';

import {
  CircleCheckIcon,
  InfoIcon,
  TriangleAlertIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { AnimatedSize } from '@/registry/ndeko/ui/animated-size';
import type { MorphState } from '@/registry/ndeko/ui/morph-button';
import { StatusOrb, type StatusOrbTone } from '@/registry/ndeko/ui/status-orb';

export const SURFACE =
  'bg-card hairline-ring ring-border rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)] dark:bg-foreground/[0.03]';

export const LINK_ROW =
  'hover:bg-foreground/[0.04] focus-visible:ring-ring/25 flex w-full min-w-0 cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-start outline-none transition-colors duration-150 focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-50';

const PICKED_ROW = 'bg-foreground/[0.05]';

export const INSET = 'bg-foreground/[0.03] rounded-lg p-3';

const PANEL = 'w-full min-w-0 max-w-md';

const PANEL_BODY = 'flex flex-col gap-4 p-6';

const RESULT =
  'flex flex-col items-center gap-3 py-4 text-center transition-[opacity,translate] duration-200 ease-(--ease-out-strong) outline-none starting:translate-y-1 starting:opacity-0';

const CALLOUT =
  'flex gap-2.5 rounded-lg p-3 text-[13px] [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:shrink-0';

const EMPTY =
  'flex flex-col items-center gap-2 px-4 py-8 text-center transition-opacity duration-200 starting:opacity-0';

const EMPTY_TILE =
  'keycap-3d text-muted-foreground flex size-10 items-center justify-center rounded-lg [&>svg]:size-5';

export type CalloutTone = 'info' | 'warning' | 'danger' | 'success';

const CALLOUT_TONE: Record<CalloutTone, string> = {
  info: 'bg-foreground/[0.04] text-muted-foreground',
  warning: 'bg-warning/10 text-warning-foreground',
  danger: 'bg-destructive/10 text-destructive-ink',
  success: 'bg-success/10 text-success-foreground',
};

const CALLOUT_ICON: Record<CalloutTone, React.ReactNode> = {
  info: <InfoIcon />,
  warning: <TriangleAlertIcon />,
  danger: <TriangleAlertIcon />,
  success: <CircleCheckIcon />,
};

export function pickedRowOf(isPicked: boolean) {
  return cn(LINK_ROW, isPicked && PICKED_ROW);
}

export function morphStateOf(isBusy: boolean): MorphState {
  if (isBusy) {
    return 'busy';
  }
  return 'idle';
}

export function orbToneOf(isGood: boolean): StatusOrbTone {
  if (isGood) {
    return 'success';
  }
  return 'error';
}

const IDLE = 0;

export function useWork(delayMs: number, onDone?: () => void) {
  const [run, setRun] = useState(IDLE);
  const isWorking = run !== IDLE;

  const finish = useEffectEvent(() => {
    setRun(IDLE);
    onDone?.();
  });

  useEffect(() => {
    if (run === IDLE) {
      return;
    }
    const timer = setTimeout(() => finish(), delayMs);
    return () => clearTimeout(timer);
  }, [run, delayMs]);

  function start() {
    setRun((current) => current + 1);
  }

  function stop() {
    setRun(IDLE);
  }

  return { isWorking, start, stop };
}

type PanelProps = {
  title: string;
  hint?: string;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
};

export function Panel({
  title,
  hint,
  action,
  className,
  children,
}: PanelProps) {
  return (
    <section aria-label={title} className={cn(SURFACE, PANEL, className)}>
      <AnimatedSize contentClassName={PANEL_BODY}>
        <div className='flex items-start justify-between gap-3'>
          <div className='flex min-w-0 flex-col gap-0.5'>
            <h3 className='text-sm font-medium text-balance'>{title}</h3>
            {hint && (
              <p className='text-muted-foreground text-xs text-pretty'>
                {hint}
              </p>
            )}
          </div>
          {action}
        </div>
        {children}
      </AnimatedSize>
    </section>
  );
}

type DetailRowProps = {
  label: string;
  children: React.ReactNode;
};

export function DetailRow({ label, children }: DetailRowProps) {
  return (
    <div className='flex items-baseline justify-between gap-4 text-[13px]'>
      <span className='text-muted-foreground shrink-0'>{label}</span>
      <span className='min-w-0 text-end tabular-nums'>{children}</span>
    </div>
  );
}

type CalloutProps = {
  tone?: CalloutTone;
  children: React.ReactNode;
};

export function Callout({ tone = 'info', children }: CalloutProps) {
  return (
    <div role='note' className={cn(CALLOUT, CALLOUT_TONE[tone])}>
      {CALLOUT_ICON[tone]}
      <div className='min-w-0 text-pretty'>{children}</div>
    </div>
  );
}

type EmptyNoteProps = {
  icon: React.ReactNode;
  title: string;
  hint: string;
  children?: React.ReactNode;
};

export function EmptyNote({ icon, title, hint, children }: EmptyNoteProps) {
  return (
    <div className={EMPTY}>
      <span aria-hidden='true' className={EMPTY_TILE}>
        {icon}
      </span>
      <p className='text-[13px] font-medium'>{title}</p>
      <p className='text-muted-foreground text-xs text-pretty'>{hint}</p>
      {children}
    </div>
  );
}

type OutcomeProps = {
  tone: StatusOrbTone;
  title: string;
  text: string;
  children?: React.ReactNode;
};

export function Outcome({ tone, title, text, children }: OutcomeProps) {
  return (
    <div role='status' className={RESULT}>
      <StatusOrb tone={tone} />
      <div className='flex flex-col gap-1'>
        <p className='text-sm font-medium text-balance'>{title}</p>
        <p className='text-muted-foreground text-[13px] text-pretty'>{text}</p>
      </div>
      {children}
    </div>
  );
}

type IllustrativeProps = {
  text?: string;
};

export function Illustrative({
  text = 'Illustrative prices',
}: IllustrativeProps) {
  return <p className='text-muted-foreground text-xs'>{text}</p>;
}
