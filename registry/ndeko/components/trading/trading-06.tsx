'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { BriefcaseIcon, ChevronDownIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/registry/ndeko/ui/alert-dialog';
import { Button } from '@/registry/ndeko/ui/button';
import {
  figureOf,
  moneyOf,
  percentChangeOf,
  signedMoneyOf,
  TrendText,
} from '@/registry/ndeko/ui/sparkline';
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/registry/ndeko/ui/table';

import { quoteOf, useLiveBoard, type Board } from './_parts/live';
import { Panel, SIMULATED, SymbolCell } from './_parts/panel';

const SORT_BUTTON =
  'group/sort hover:text-foreground focus-visible:ring-ring/25 inline-flex cursor-pointer items-center gap-1 rounded-sm outline-none transition-colors duration-150 focus-visible:ring-[3px]';

const SORT_ICON = 'size-3 transition-[opacity,rotate] duration-150';

const WIDE_CELL = 'hidden text-end tabular-nums @xl:table-cell';

const WIDE_HEAD = 'hidden text-end @xl:table-cell';

const EMPTY =
  'flex h-64 flex-col items-center justify-center gap-3 px-6 text-center transition-opacity duration-200 starting:opacity-0';

type Holding = {
  symbol: string;
  quantity: number;
  cost: number;
};

const HOLDINGS: readonly Holding[] = [
  { symbol: 'HLDN', quantity: 40, cost: 162.4 },
  { symbol: 'KAIO', quantity: 120, cost: 71.85 },
  { symbol: 'ORTL', quantity: 65, cost: 88.2 },
  { symbol: 'FRNW', quantity: 210, cost: 41.1 },
  { symbol: 'SLTA', quantity: 28, cost: 118.6 },
];

type SortKey = 'symbol' | 'value' | 'profit';

type Sort = {
  key: SortKey;
  isDescending: boolean;
};

const FIRST_SORT: Sort = { key: 'value', isDescending: true };

type Position = Holding & {
  name: string;
  price: number;
  value: number;
  paid: number;
  profit: number;
};

function positionOf(holding: Holding, board: Board): Position {
  const { listing, price } = quoteOf(board, holding.symbol);
  const value = holding.quantity * price;
  const paid = holding.quantity * holding.cost;
  const profit = value - paid;
  return { ...holding, name: listing.name, price, value, paid, profit };
}

function comparedBy(key: SortKey, left: Position, right: Position) {
  if (key === 'symbol') {
    return left.symbol.localeCompare(right.symbol);
  }
  return left[key] - right[key];
}

function sortedPositionsOf(
  holdings: readonly Holding[],
  board: Board,
  sort: Sort
) {
  const positions = holdings.map((holding) => positionOf(holding, board));
  positions.sort((left, right) => comparedBy(sort.key, left, right));
  if (sort.isDescending) {
    positions.reverse();
  }
  return positions;
}

function totalOf(positions: readonly Position[], key: 'value' | 'paid') {
  let total = 0;
  for (const position of positions) {
    total += position[key];
  }
  return total;
}

function nextSortOf(sort: Sort, key: SortKey): Sort {
  if (sort.key === key) {
    return { key, isDescending: !sort.isDescending };
  }
  return { key, isDescending: key !== 'symbol' };
}

function ariaSortOf(sort: Sort, key: SortKey) {
  if (sort.key !== key) {
    return 'none';
  }
  if (sort.isDescending) {
    return 'descending';
  }
  return 'ascending';
}

function sortIconClassOf(sort: Sort, key: SortKey) {
  if (sort.key !== key) {
    return cn(SORT_ICON, 'opacity-0 group-hover/sort:opacity-50');
  }
  if (sort.isDescending) {
    return cn(SORT_ICON, 'opacity-100');
  }
  return cn(SORT_ICON, 'rotate-180 opacity-100');
}

function closeWordsOf(position: Position | undefined) {
  if (!position) {
    return '';
  }
  const quantity = figureOf(position.quantity, 0);
  const price = figureOf(position.price, 2);
  const profit = signedMoneyOf(position.profit);
  return `Sells ${quantity} ${position.symbol} near ${price}. That books ${profit} before fees.`;
}

type SortHeadProps = {
  label: string;
  sortKey: SortKey;
  sort: Sort;
  onSort: (sort: Sort) => void;
  className?: string;
};

function SortHead({ label, sortKey, sort, onSort, className }: SortHeadProps) {
  return (
    <TableHead aria-sort={ariaSortOf(sort, sortKey)} className={className}>
      <button
        type='button'
        className={SORT_BUTTON}
        onClick={() => onSort(nextSortOf(sort, sortKey))}
      >
        {label}
        <ChevronDownIcon className={sortIconClassOf(sort, sortKey)} />
      </button>
    </TableHead>
  );
}

export default function Trading06() {
  const [holdings, setHoldings] = useState(HOLDINGS);
  const [sort, setSort] = useState(FIRST_SORT);
  const [closing, setClosing] = useState<string | null>(null);
  const [isAsking, setIsAsking] = useState(false);
  const board = useLiveBoard();

  const positions = sortedPositionsOf(holdings, board, sort);
  const value = totalOf(positions, 'value');
  const paid = totalOf(positions, 'paid');
  const profit = value - paid;
  const closingPosition = positions.find(
    (position) => position.symbol === closing
  );

  const ask = (symbol: string) => {
    setClosing(symbol);
    setIsAsking(true);
  };

  const close = () => {
    setHoldings(holdings.filter((holding) => holding.symbol !== closing));
    toast.success(`${closing} position closed`);
  };

  return (
    <Panel title='Positions' note={SIMULATED} className='max-w-3xl'>
      {positions.length === 0 ? (
        <div className={EMPTY}>
          <span className='keycap-3d text-muted-foreground flex size-9 items-center justify-center rounded-lg'>
            <BriefcaseIcon className='size-4' />
          </span>
          <p className='text-[13px] font-medium'>No open positions</p>
          <p className='text-muted-foreground max-w-64 text-xs text-pretty'>
            Shares you buy appear here with their profit or loss.
          </p>
          <Button
            variant='outline'
            size='sm'
            onClick={() => setHoldings(HOLDINGS)}
          >
            Bring the positions back
          </Button>
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow className='hover:bg-transparent'>
              <SortHead
                label='Symbol'
                sortKey='symbol'
                sort={sort}
                onSort={setSort}
              />
              <TableHead className={WIDE_HEAD}>Shares</TableHead>
              <TableHead className={WIDE_HEAD}>Average cost</TableHead>
              <TableHead className={WIDE_HEAD}>Last</TableHead>
              <SortHead
                label='Value'
                sortKey='value'
                sort={sort}
                onSort={setSort}
                className='text-end'
              />
              <SortHead
                label='Profit'
                sortKey='profit'
                sort={sort}
                onSort={setSort}
                className='text-end'
              />
              <TableHead className='w-px'>
                <span className='sr-only'>Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {positions.map((position) => (
              <TableRow key={position.symbol}>
                <TableCell className='max-w-36'>
                  <SymbolCell symbol={position.symbol} name={position.name} />
                </TableCell>
                <TableCell className={WIDE_CELL}>
                  {figureOf(position.quantity, 0)}
                </TableCell>
                <TableCell className={WIDE_CELL}>
                  {figureOf(position.cost, 2)}
                </TableCell>
                <TableCell className={WIDE_CELL}>
                  {figureOf(position.price, 2)}
                </TableCell>
                <TableCell className='text-end font-medium tabular-nums'>
                  {moneyOf(position.value)}
                </TableCell>
                <TableCell className='text-end'>
                  <span className='flex flex-col items-end'>
                    <TrendText
                      value={position.profit}
                      text={signedMoneyOf(position.profit)}
                    />
                    <TrendText
                      value={percentChangeOf(position.cost, position.price)}
                      className='text-xs [&_svg]:hidden'
                    />
                  </span>
                </TableCell>
                <TableCell className='ps-0'>
                  <Button
                    variant='ghost'
                    size='sm'
                    aria-label={`Close the ${position.symbol} position`}
                    onClick={() => ask(position.symbol)}
                  >
                    Close
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow className='hover:bg-transparent'>
              <TableCell>Total</TableCell>
              <TableCell className={WIDE_CELL} />
              <TableCell className={WIDE_CELL} />
              <TableCell className={WIDE_CELL} />
              <TableCell className='text-end tabular-nums'>
                {moneyOf(value)}
              </TableCell>
              <TableCell className='text-end'>
                <TrendText value={profit} text={signedMoneyOf(profit)} />
              </TableCell>
              <TableCell />
            </TableRow>
          </TableFooter>
        </Table>
      )}
      <AlertDialog open={isAsking} onOpenChange={setIsAsking}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {`Close ${closing ?? 'the position'}`}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {closeWordsOf(closingPosition)}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep the position</AlertDialogCancel>
            <AlertDialogAction variant='destructive' onClick={close}>
              Close position
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Panel>
  );
}
