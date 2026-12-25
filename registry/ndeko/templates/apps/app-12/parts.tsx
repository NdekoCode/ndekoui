import { cn } from '@/registry/ndeko/lib/utils';

import { CATEGORY_ICONS } from './glyphs';
import type { Category } from './model';

export const CARD =
  'bg-card hairline-ring ring-border rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const FILL =
  'block h-full origin-left rounded-full transition-transform duration-300 ease-(--ease-out-strong) motion-reduce:transition-none rtl:origin-right';

function fillLookOf(isOver: boolean) {
  if (isOver) {
    return 'bg-destructive';
  }
  return 'bg-foreground/70';
}

type MeterProps = {
  share: number;
  isOver?: boolean;
};

export function Meter({ share, isOver = false }: MeterProps) {
  return (
    <div
      aria-hidden='true'
      className='bg-foreground/10 h-1.5 overflow-hidden rounded-full'
    >
      <span
        className={cn(FILL, fillLookOf(isOver))}
        style={{ transform: `scaleX(${share.toFixed(3)})` }}
      />
    </div>
  );
}

export function CategoryTile({ category }: { category: Category }) {
  const Glyph = CATEGORY_ICONS[category];

  return (
    <span
      aria-hidden='true'
      className='keycap-3d text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-lg [&>svg]:size-4'
    >
      <Glyph />
    </span>
  );
}

type PageTitleProps = {
  title: string;
  line: string;
};

export function PageTitle({ title, line }: PageTitleProps) {
  return (
    <div className='flex min-w-0 flex-col gap-1'>
      <h1 className='text-lg font-semibold text-balance'>{title}</h1>
      <p className='text-muted-foreground text-[13px] tabular-nums'>{line}</p>
    </div>
  );
}
