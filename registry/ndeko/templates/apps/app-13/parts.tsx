'use client';

import { SearchIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Badge, type BadgeProps } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { Input } from '@/registry/ndeko/ui/input';

import { STATUS_LABELS, type VehicleStatus } from './model';

const STATUS_VARIANTS: Record<VehicleStatus, BadgeProps['variant']> = {
  working: 'success',
  idle: 'secondary',
  returning: 'secondary',
  charging: 'secondary',
  held: 'warning',
  blocked: 'destructive',
};

function levelLookOf(battery: number) {
  if (battery < 20) {
    return 'bg-destructive';
  }
  if (battery < 40) {
    return 'bg-warning';
  }
  return 'bg-foreground/50';
}

export function StatusBadge({ status }: { status: VehicleStatus }) {
  return (
    <Badge variant={STATUS_VARIANTS[status]}>{STATUS_LABELS[status]}</Badge>
  );
}

export function BatteryMeter({ battery }: { battery: number }) {
  return (
    <span className='flex items-center gap-1.5'>
      <span
        aria-hidden='true'
        className='bg-foreground/10 h-1.5 w-8 overflow-hidden rounded-full'
      >
        <span
          className={cn('block h-full rounded-full', levelLookOf(battery))}
          style={{ width: `${battery}%` }}
        />
      </span>
      <span className='text-muted-foreground w-8 text-end text-xs tabular-nums'>
        <span className='sr-only'>Battery </span>
        {battery}%
      </span>
    </span>
  );
}

type SearchFieldProps = {
  label: string;
  value: string;
  onChange: (text: string) => void;
};

export function SearchField({ label, value, onChange }: SearchFieldProps) {
  return (
    <div className='relative w-full min-w-0'>
      <SearchIcon className='text-muted-foreground pointer-events-none absolute start-2.5 top-1/2 z-10 size-3.5 -translate-y-1/2' />
      <Input
        type='search'
        aria-label={label}
        placeholder={label}
        value={value}
        onValueChange={onChange}
        className='ps-8'
      />
    </div>
  );
}

type EmptyListProps = {
  title: string;
  line: string;
  action: string;
  onAction: () => void;
};

export function EmptyList({ title, line, action, onAction }: EmptyListProps) {
  return (
    <div className='flex flex-col items-center gap-1 px-6 py-12 text-center'>
      <p className='text-sm font-medium'>{title}</p>
      <p className='text-muted-foreground max-w-72 text-xs text-pretty'>
        {line}
      </p>
      <Button variant='outline' onClick={onAction} className='mt-3'>
        {action}
      </Button>
    </div>
  );
}
