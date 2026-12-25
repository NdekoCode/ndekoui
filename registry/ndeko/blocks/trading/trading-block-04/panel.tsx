import { cn } from '@/registry/ndeko/lib/utils';

import { CompanyMark } from '@/registry/ndeko/ui/company-mark';

export const SIMULATED = 'Simulated prices';

const FIGURE_ROW =
  'flex min-h-7 items-center justify-between gap-3 text-[13px]';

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
