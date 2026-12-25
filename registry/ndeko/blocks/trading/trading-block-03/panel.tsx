'use client';

import { useId } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import { Badge } from '@/registry/ndeko/ui/badge';
import { CompanyMark } from '@/registry/ndeko/ui/company-mark';

export const SIMULATED = 'Simulated prices';

export const ILLUSTRATIVE = 'Illustrative';

const PANEL =
  'bg-card hairline-ring ring-border @container flex w-full min-w-0 flex-col rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const PANEL_HEADER =
  'flex min-h-12 flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-2.5';

const FIGURE_ROW =
  'flex min-h-7 items-center justify-between gap-3 text-[13px]';

type PanelProps = {
  title: string;
  note?: string;
  actions?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
};

export function Panel({
  title,
  note,
  actions,
  className,
  children,
}: PanelProps) {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className={cn(PANEL, className)}>
      <header className={PANEL_HEADER}>
        <div className='flex min-w-0 items-center gap-2'>
          <h3 id={titleId} className='truncate text-sm font-medium'>
            {title}
          </h3>
          {note && (
            <Badge variant='secondary' className='shrink-0'>
              {note}
            </Badge>
          )}
        </div>
        {actions}
      </header>
      {children}
    </section>
  );
}

type SymbolCellProps = {
  symbol: string;
  name: string;
};

export function SymbolCell({ symbol, name }: SymbolCellProps) {
  return (
    <span className='flex min-w-0 items-center gap-2.5'>
      <CompanyMark seed={name} size='lg' />
      <span className='flex min-w-0 flex-col text-start'>
        <span className='text-[13px] leading-4 font-medium'>{symbol}</span>
        <span className='text-muted-foreground truncate text-xs leading-4'>
          {name}
        </span>
      </span>
    </span>
  );
}

type FigureRowProps = {
  label: string;
  className?: string;
  children: React.ReactNode;
};

export function FigureRow({ label, className, children }: FigureRowProps) {
  return (
    <div className={FIGURE_ROW}>
      <dt className='text-muted-foreground'>{label}</dt>
      <dd className={cn('text-end font-medium tabular-nums', className)}>
        {children}
      </dd>
    </div>
  );
}
