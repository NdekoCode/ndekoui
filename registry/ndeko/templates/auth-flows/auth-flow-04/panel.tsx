'use client';

import { SearchIcon } from '@/registry/ndeko/lib/icons';
import { Input } from '@/registry/ndeko/ui/input';

const ROW =
  'flex flex-wrap items-center gap-x-4 gap-y-3 py-4 transition-[opacity,translate] duration-200 ease-(--ease-out-strong) starting:translate-y-1.5 starting:opacity-0 motion-reduce:starting:translate-y-0';

type PanelProps = {
  children: React.ReactNode;
};

export function Panel({ children }: PanelProps) {
  return (
    <section className='bg-card hairline-ring ring-border rounded-xl p-5'>
      {children}
    </section>
  );
}

type RowPanelProps = PanelProps & {
  label: string;
};

export function RowPanel({ label, children }: RowPanelProps) {
  return (
    <ul
      aria-label={label}
      className='bg-card hairline-ring ring-border hairline-divide-y divide-border rounded-xl px-5'
    >
      {children}
    </ul>
  );
}

type PanelRowProps = {
  lead?: React.ReactNode;
  title: string;
  line: string;
  badge?: React.ReactNode;
  children?: React.ReactNode;
};

export function PanelRow({
  lead,
  title,
  line,
  badge,
  children,
}: PanelRowProps) {
  return (
    <li className={ROW}>
      {lead}
      <div className='min-w-0 flex-1 basis-48'>
        <div className='flex items-center gap-2'>
          <p className='truncate text-[13px] font-medium'>{title}</p>
          {badge}
        </div>
        <p className='text-muted-foreground text-xs text-pretty break-words'>
          {line}
        </p>
      </div>
      {children}
    </li>
  );
}

export function RowMark({ children }: PanelProps) {
  return (
    <span
      aria-hidden='true'
      className='keycap-3d text-muted-foreground flex size-9 shrink-0 items-center justify-center rounded-lg'
    >
      {children}
    </span>
  );
}

type SearchBoxProps = {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
};

export function SearchBox({ label, value, onValueChange }: SearchBoxProps) {
  return (
    <div className='relative min-w-0 flex-1 basis-48'>
      <SearchIcon className='text-muted-foreground pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2' />
      <Input
        type='search'
        aria-label={label}
        placeholder={label}
        value={value}
        onValueChange={(next) => onValueChange(next)}
        className='ps-8'
      />
    </div>
  );
}
