'use client';

import { signedMoneyOf, TrendText } from '@/registry/ndeko/ui/sparkline';

import { movedTodayOf, totalOf, type Line } from './holdings';
import { Panel, SIMULATED } from './panel';

const ROW =
  'grid grid-cols-[3.25rem_minmax(0,1fr)_5.5rem] items-center gap-2 text-[13px]';

const BAR =
  'absolute inset-y-0.5 rounded-sm transition-[left,width] duration-300 ease-(--ease-out-strong) motion-reduce:transition-none';

function barStyleOf(moved: number, widest: number) {
  const width = (Math.abs(moved) / widest) * 50;
  let left = 50;
  let backgroundColor = 'var(--success)';
  if (moved < 0) {
    left -= width;
    backgroundColor = 'var(--destructive)';
  }
  return {
    left: `${left.toFixed(2)}%`,
    width: `${width.toFixed(2)}%`,
    backgroundColor,
  };
}

type DayImpactProps = {
  lines: readonly Line[];
};

export function DayImpact({ lines }: DayImpactProps) {
  const total = totalOf(lines, movedTodayOf);
  const moves = lines.map((line) => ({
    symbol: line.listing.symbol,
    moved: movedTodayOf(line),
  }));
  const sizes = moves.map(({ moved }) => Math.abs(moved));
  const widest = Math.max(1, ...sizes);
  const ranked = moves.sort((left, right) => right.moved - left.moved);

  return (
    <Panel
      title='What moved today'
      note={SIMULATED}
      className='h-full'
      actions={<TrendText value={total} text={signedMoneyOf(total)} isChip />}
    >
      <ul className='flex flex-col gap-2 px-4 pt-1 pb-4'>
        {ranked.map(({ symbol, moved }) => (
          <li key={symbol} className={ROW}>
            <span className='font-medium'>{symbol}</span>
            <span
              aria-hidden='true'
              className='bg-foreground/[0.03] relative h-6 rounded-sm'
            >
              <span className='bg-border absolute inset-y-0 left-1/2 w-px' />
              <span className={BAR} style={barStyleOf(moved, widest)} />
            </span>
            <TrendText
              value={moved}
              text={signedMoneyOf(moved)}
              className='justify-end'
            />
          </li>
        ))}
      </ul>
    </Panel>
  );
}
