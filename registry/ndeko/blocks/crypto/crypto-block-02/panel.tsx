'use client';

import { cn } from '@/registry/ndeko/lib/utils';
import { AnimatedSize } from '@/registry/ndeko/ui/animated-size';
import { StatusOrb, type StatusOrbTone } from '@/registry/ndeko/ui/status-orb';

export const SURFACE =
  'bg-card hairline-ring ring-border rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)] dark:bg-foreground/[0.03]';

const PANEL = 'w-full min-w-0 max-w-md';

const PANEL_BODY = 'flex flex-col gap-4 p-6';

const RESULT =
  'flex flex-col items-center gap-3 py-4 text-center transition-[opacity,translate] duration-200 ease-(--ease-out-strong) outline-none starting:translate-y-1 starting:opacity-0';

type PanelProps = {
  title: string;
  hint?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
};

export function Panel({ title, hint, action, children }: PanelProps) {
  return (
    <section aria-label={title} className={cn(SURFACE, PANEL)}>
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

type OutcomeProps = {
  tone: StatusOrbTone;
  title: string;
  text: string;
  children: React.ReactNode;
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
