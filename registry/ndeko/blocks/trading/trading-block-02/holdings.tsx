'use client';

import { cn } from '@/registry/ndeko/lib/utils';
import {
  figureOf,
  moneyOf,
  percentChangeOf,
  signedMoneyOf,
  Sparkline,
  TrendText,
} from '@/registry/ndeko/ui/sparkline';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/registry/ndeko/ui/table';

import { quoteOf, type Board } from './live';
import { dayValuesOf, type Listing } from './market';
import { SymbolCell } from './panel';

const WIDE = 'hidden text-end tabular-nums @2xl:table-cell';

const TABLE_SCROLLER =
  'overflow-x-auto outline-none focus-visible:ring-ring/25 focus-visible:ring-[3px] focus-visible:ring-inset [&>[data-slot=table-container]]:overflow-visible';

const SHARE_TRACK =
  'bg-foreground/[0.06] relative block h-1 w-16 overflow-hidden rounded-full';

const SHARE_FILL =
  'bg-foreground/45 absolute inset-0 origin-left rounded-full transition-transform duration-300 ease-(--ease-out-strong) motion-reduce:transition-none';

const LEGEND =
  'focus-visible:ring-ring/25 hover:bg-foreground/[0.04] aria-pressed:bg-foreground/[0.07] inline-flex h-8 cursor-pointer items-center gap-2 rounded-md px-2 text-[13px] tabular-nums outline-none transition-[background-color,opacity] duration-150 focus-visible:ring-[3px] data-dimmed:opacity-50';

const HOLDINGS = [
  { symbol: 'KAIO', quantity: 120, cost: 71.85 },
  { symbol: 'HLDN', quantity: 58, cost: 162.4 },
  { symbol: 'LMRA', quantity: 30, cost: 252.1 },
  { symbol: 'SLTA', quantity: 44, cost: 118.6 },
  { symbol: 'NVRA', quantity: 95, cost: 60.2 },
  { symbol: 'FRNW', quantity: 110, cost: 41.1 },
  { symbol: 'TDWL', quantity: 85, cost: 33.4 },
];

const SECTORS = [
  { name: 'Technology', color: 'var(--series-1)' },
  { name: 'Industrials', color: 'var(--series-2)' },
  { name: 'Health', color: 'var(--series-3)' },
  { name: 'Energy', color: 'var(--series-4)' },
  { name: 'Consumer', color: 'var(--series-5)' },
];

export type Line = {
  listing: Listing;
  quantity: number;
  cost: number;
  price: number;
};

export function valueOf(line: Line) {
  return line.quantity * line.price;
}

export function movedTodayOf(line: Line) {
  return line.quantity * (line.price - line.listing.previous);
}

export function linesOf(board: Board): Line[] {
  return HOLDINGS.map(({ symbol, quantity, cost }) => {
    const { listing, price } = quoteOf(board, symbol);
    return { listing, quantity, cost, price };
  });
}

export function totalOf(lines: readonly Line[], read: (line: Line) => number) {
  let total = 0;
  for (const line of lines) {
    total += read(line);
  }
  return total;
}

function sectorPercentOf(lines: readonly Line[], sector: string) {
  const whole = Math.max(totalOf(lines, valueOf), 1);
  const own = lines.filter((line) => line.listing.sector === sector);
  return (totalOf(own, valueOf) / whole) * 100;
}

function nextSectorOf(sector: string | null, pressed: string) {
  if (sector === pressed) {
    return null;
  }
  return pressed;
}

type SectorStripProps = {
  lines: readonly Line[];
  sector: string | null;
  onSector: (sector: string | null) => void;
};

export function SectorStrip({ lines, sector, onSector }: SectorStripProps) {
  const shares = SECTORS.map(({ name, color }) => ({
    name,
    color,
    percent: sectorPercentOf(lines, name),
    isDimmed: sector !== null && sector !== name,
  }));

  return (
    <div className='flex flex-col gap-2 px-4 pb-3'>
      <div
        aria-hidden='true'
        className='flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full'
      >
        {shares.map(({ name, color, percent, isDimmed }) => (
          <span
            key={name}
            className={cn(
              'h-full transition-opacity duration-200',
              isDimmed && 'opacity-30'
            )}
            style={{ width: `${percent.toFixed(2)}%`, backgroundColor: color }}
          />
        ))}
      </div>
      <div
        role='group'
        aria-label='Show one sector'
        className='-mx-2 flex flex-wrap gap-0.5'
      >
        {shares.map(({ name, color, percent, isDimmed }) => (
          <button
            key={name}
            type='button'
            aria-pressed={sector === name}
            data-dimmed={isDimmed || undefined}
            className={LEGEND}
            onClick={() => onSector(nextSectorOf(sector, name))}
          >
            <span
              aria-hidden='true'
              className='size-2 rounded-full'
              style={{ backgroundColor: color }}
            />
            {name}
            <span className='text-muted-foreground'>
              {`${percent.toFixed(0)}%`}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

type HoldingRowProps = {
  line: Line;
  whole: number;
};

function HoldingRow({ line, whole }: HoldingRowProps) {
  const { listing, quantity, cost, price } = line;
  const value = valueOf(line);
  const share = value / Math.max(whole, 1);
  const percent = share * 100;
  const profit = quantity * (price - cost);

  return (
    <TableRow>
      <TableCell className='max-w-32 @md:max-w-40'>
        <SymbolCell symbol={listing.symbol} name={listing.name} />
      </TableCell>
      <TableCell className='hidden w-28 @3xl:table-cell'>
        <Sparkline
          values={dayValuesOf(listing, 28)}
          label={`${listing.symbol} today`}
        />
      </TableCell>
      <TableCell className={WIDE}>{figureOf(price, 2)}</TableCell>
      <TableCell className={WIDE}>{figureOf(quantity, 0)}</TableCell>
      <TableCell className='hidden @2xl:table-cell'>
        <span className='flex items-center justify-end gap-2 tabular-nums'>
          <span aria-hidden='true' className={SHARE_TRACK}>
            <span
              className={SHARE_FILL}
              style={{ transform: `scaleX(${share.toFixed(3)})` }}
            />
          </span>
          {`${percent.toFixed(1)}%`}
        </span>
      </TableCell>
      <TableCell className='text-end font-medium tabular-nums'>
        {moneyOf(value)}
      </TableCell>
      <TableCell className='text-end'>
        <span className='flex flex-col items-end'>
          <TrendText value={profit} text={signedMoneyOf(profit)} />
          <TrendText
            value={percentChangeOf(cost, price)}
            className='text-xs [&_svg]:hidden'
          />
        </span>
      </TableCell>
    </TableRow>
  );
}

type HoldingTableProps = {
  lines: readonly Line[];
  sector: string | null;
};

export function HoldingTable({ lines, sector }: HoldingTableProps) {
  const whole = totalOf(lines, valueOf);
  const listed = lines.filter((line) => {
    const isInSector = line.listing.sector === sector;
    return sector === null || isInSector;
  });

  return (
    <div
      role='group'
      tabIndex={0}
      aria-label='Holdings'
      className={TABLE_SCROLLER}
    >
      <Table>
        <TableHeader>
          <TableRow className='hover:bg-transparent'>
            <TableHead>Symbol</TableHead>
            <TableHead className='hidden @3xl:table-cell'>Today</TableHead>
            <TableHead className={cn(WIDE, 'font-medium')}>Last</TableHead>
            <TableHead className={cn(WIDE, 'font-medium')}>Shares</TableHead>
            <TableHead className={cn(WIDE, 'font-medium')}>
              Part of total
            </TableHead>
            <TableHead className='text-end'>Value</TableHead>
            <TableHead className='text-end'>Profit</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {listed.map((line) => (
            <HoldingRow key={line.listing.symbol} line={line} whole={whole} />
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
