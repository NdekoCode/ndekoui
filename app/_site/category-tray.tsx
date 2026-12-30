import Link from 'next/link';
import type { ReactNode } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';

import { evenCellSpans, TRAY, TRAY_CELL, TRAY_CELL_LINK } from './tray';

export type CategoryCell = {
  href: string;
  name: string;
  count: string;
  picture: ReactNode;
};

type CategoryTrayProps = {
  cells: CategoryCell[];
  cellsPerRow: 3 | 4;
};

/** On two columns, an odd last cell takes the row. */
const CELL_PLACE = 'min-w-0 sm:max-lg:last:odd:col-span-full';

const CELL = cn(
  TRAY_CELL,
  TRAY_CELL_LINK,
  'hover:bg-card/70 dark:hover:bg-foreground/[0.05] flex h-full flex-col transition-colors'
);

/** Categories as cells of one tray: what is inside, its name and its count. */
export function CategoryTray({ cells, cellsPerRow }: CategoryTrayProps) {
  const spans = evenCellSpans(cells.length, cellsPerRow);

  return (
    <ul className={cn(TRAY, 'grid gap-1.5 sm:grid-cols-2 lg:grid-cols-12')}>
      {cells.map((cell, index) => (
        <li key={cell.href} className={cn(CELL_PLACE, spans[index])}>
          <Link href={cell.href} className={CELL}>
            {cell.picture}
            <span className='mt-auto flex items-baseline justify-between gap-2 px-3.5 pt-3 pb-3.5'>
              <span className='text-sm font-medium'>{cell.name}</span>
              <span className='text-muted-foreground text-xs tabular-nums'>
                {cell.count}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
