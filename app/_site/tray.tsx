import type { ComponentProps, ComponentType } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';

/* The corners of a cell are the corners of the tray less its padding, so the two curves stay parallel. */
export const TRAY =
  'bg-foreground/[0.05] rounded-[1.75rem] p-1.5 dark:bg-foreground/[0.07]';

export const TRAY_CELL =
  'bg-card relative min-w-0 rounded-[calc(1.75rem-0.375rem)] shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

/** The corners alone, for a surface that brings its own colours, such as code. */
export const TRAY_CORNERS = 'rounded-[calc(1.75rem-0.375rem)]';

/** For a cell that is one link: it answers the pointer and the keyboard as a whole. */
export const TRAY_CELL_LINK =
  'group focus-visible:ring-ring/40 block overflow-hidden outline-none focus-visible:ring-[3px]';

/** The grey surface of a section. It holds white cells, 6px apart. */
export function Tray({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn(TRAY, 'grid grid-cols-1 gap-1.5', className)}
      {...props}
    />
  );
}

export function TrayCell({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn(TRAY_CELL, className)} {...props} />;
}

const CELL_SPANS: Record<number, string> = {
  1: 'lg:col-span-12',
  2: 'lg:col-span-6',
  3: 'lg:col-span-4',
  4: 'lg:col-span-3',
};

/** For a tray of twelve columns: seven cells by four make rows of 4 and 3, five make 3 and 2, so no row ends on a hole. */
export function evenCellSpans(cellCount: number, cellsPerRow: number) {
  const rowCount = Math.ceil(cellCount / cellsPerRow);
  const spans: string[] = [];
  for (let rowsLeft = rowCount; rowsLeft > 0; rowsLeft -= 1) {
    const cellsLeft = cellCount - spans.length;
    const rowLength = Math.ceil(cellsLeft / rowsLeft);
    const rowSpans = new Array<string>(rowLength).fill(CELL_SPANS[rowLength]);
    spans.push(...rowSpans);
  }
  return spans;
}

type Square = {
  row: number;
  column: number;
  /** Lights up in the brand colour while the pointer is on the cell. */
  isLit?: boolean;
};

const SQUARES: Square[] = [
  { row: 1, column: 2 },
  { row: 1, column: 4 },
  { row: 2, column: 1 },
  { row: 2, column: 3, isLit: true },
  { row: 3, column: 2 },
  { row: 3, column: 3 },
];

const SQUARE =
  'hairline-ring ring-foreground/[0.13] rounded-[0.7rem] transition-[background-color,box-shadow] duration-300';

const LIT_SQUARE =
  'group-hover:bg-primary/12 group-hover:ring-primary/30 group-focus-visible:bg-primary/12 group-focus-visible:ring-primary/30';

function squareClassOf(square: Square) {
  if (square.isLit) {
    return cn(SQUARE, LIT_SQUARE);
  }
  return SQUARE;
}

function squareStyleOf(square: Square) {
  return { gridRowStart: square.row, gridColumnStart: square.column };
}

type CornerTilesProps = {
  Icon: ComponentType<{ className?: string }>;
  className?: string;
};

/** The squares of the home hero gathered in the corner of a cell, the last one holding its icon. */
export function CornerTiles({ Icon, className }: CornerTilesProps) {
  return (
    <span
      aria-hidden='true'
      className={cn(
        'pointer-events-none absolute right-3 bottom-3 grid grid-cols-[repeat(4,2.5rem)] grid-rows-[repeat(3,2.5rem)] gap-1.5',
        className
      )}
    >
      <span className='col-span-full row-span-full grid grid-cols-subgrid grid-rows-subgrid mask-t-from-50% mask-l-from-40%'>
        {SQUARES.map((square) => (
          <span
            key={`${square.row}-${square.column}`}
            style={squareStyleOf(square)}
            className={squareClassOf(square)}
          />
        ))}
      </span>
      <span className='keycap-3d text-foreground col-start-4 row-start-3 flex items-center justify-center rounded-[0.7rem]'>
        <Icon className='size-5' />
      </span>
    </span>
  );
}
