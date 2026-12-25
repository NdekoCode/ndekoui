'use client';

import { SearchIcon } from '@/registry/ndeko/lib/icons';
import { Badge, type BadgeProps } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { Input } from '@/registry/ndeko/ui/input';

import type { ProductKind } from './data';
import { PRODUCT_ICONS } from './glyphs';
import {
  LEVEL_LABELS,
  STAGE_LABELS,
  type Stage,
  type StockLevel,
} from './model';

const STAGE_VARIANTS: Record<Stage, BadgeProps['variant']> = {
  new: 'warning',
  packed: 'default',
  shipped: 'info',
  delivered: 'success',
  cancelled: 'secondary',
};

const LEVEL_VARIANTS: Record<StockLevel, BadgeProps['variant']> = {
  good: 'success',
  low: 'warning',
  out: 'destructive',
};

export function StageBadge({ stage }: { stage: Stage }) {
  return <Badge variant={STAGE_VARIANTS[stage]}>{STAGE_LABELS[stage]}</Badge>;
}

export function LevelBadge({ level }: { level: StockLevel }) {
  return <Badge variant={LEVEL_VARIANTS[level]}>{LEVEL_LABELS[level]}</Badge>;
}

export function ProductTile({ kind }: { kind: ProductKind }) {
  const KindIcon = PRODUCT_ICONS[kind];

  return (
    <span
      aria-hidden='true'
      className='keycap-3d text-muted-foreground flex size-9 shrink-0 items-center justify-center rounded-lg [&>svg]:size-4'
    >
      <KindIcon />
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
    <div className='relative w-full min-w-0 @2xl:max-w-64'>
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
    <div className='flex flex-col items-center gap-1 px-6 py-14 text-center'>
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
