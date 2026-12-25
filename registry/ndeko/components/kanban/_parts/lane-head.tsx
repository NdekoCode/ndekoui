import { cn } from '@/registry/ndeko/lib/utils';

const COUNT =
  'text-muted-foreground bg-foreground/[0.06] inline-flex h-5 min-w-5 items-center justify-center rounded-sm px-1.5 text-xs tabular-nums transition-colors duration-150';

const COUNT_FULL = 'bg-warning/10 text-warning-foreground';

function countTextOf(count: number, limit: number | undefined) {
  if (limit === undefined) {
    return String(count);
  }
  return `${count} of ${limit}`;
}

type LaneHeadProps = {
  title: string;
  color: string;
  count: number;
  limit?: number;
  children?: React.ReactNode;
};

export function LaneHead({
  title,
  color,
  count,
  limit,
  children,
}: LaneHeadProps) {
  const isFull = limit !== undefined && count >= limit;

  return (
    <header className='flex h-7 min-w-0 items-center gap-2 ps-1'>
      <span
        aria-hidden='true'
        style={{ background: color }}
        className='size-2 shrink-0 rounded-full'
      />
      <h4 className='truncate text-[13px] font-medium'>{title}</h4>
      <span className={cn(COUNT, isFull && COUNT_FULL)}>
        {countTextOf(count, limit)}
      </span>
      <div className='ms-auto flex shrink-0 items-center'>{children}</div>
    </header>
  );
}
