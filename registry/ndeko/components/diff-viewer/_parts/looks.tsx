import { countOfKind, type Kind, type Line } from './diff';

export const CARD =
  'bg-card hairline-ring ring-border flex w-full flex-col overflow-hidden rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

export const HEAD =
  'hairline-b border-border flex min-h-12 flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2';

export const NUMBER =
  'text-muted-foreground w-10 shrink-0 pr-2 text-right tabular-nums select-none';

export const CODE = 'font-mono text-xs leading-6';

export const ROW_CLASS: Record<Kind, string> = {
  same: '',
  removed: 'bg-destructive/[0.08]',
  added: 'bg-success/[0.1]',
};

export const PIECE_CLASS: Record<Kind, string> = {
  same: '',
  removed: 'bg-destructive/20 rounded-xs',
  added: 'bg-success/25 rounded-xs',
};

const MARKS: Record<Kind, string> = {
  same: ' ',
  removed: '-',
  added: '+',
};

const MARK_CLASS: Record<Kind, string> = {
  same: 'w-5 shrink-0 text-center select-none',
  removed: 'text-destructive-ink w-5 shrink-0 text-center select-none',
  added: 'text-success-foreground w-5 shrink-0 text-center select-none',
};

export function Mark({ kind }: { kind: Kind }) {
  return <span className={MARK_CLASS[kind]}>{MARKS[kind]}</span>;
}

export function Counts({ lines }: { lines: Line[] }) {
  return (
    <p className='flex gap-2 text-xs font-medium tabular-nums'>
      <span className='text-success-foreground'>
        <span className='sr-only'>{'Lines added: '}</span>
        {`+${countOfKind(lines, 'added')}`}
      </span>
      <span className='text-destructive-ink'>
        <span className='sr-only'>{'Lines removed: '}</span>
        {`-${countOfKind(lines, 'removed')}`}
      </span>
    </p>
  );
}
