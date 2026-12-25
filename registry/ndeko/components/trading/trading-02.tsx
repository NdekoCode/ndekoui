'use client';

import { useEffect, useMemo, useState } from 'react';

import { ChevronDownIcon, SlidersIcon } from '@/registry/ndeko/lib/icons';
import { Badge } from '@/registry/ndeko/ui/badge';
import { buttonVariants } from '@/registry/ndeko/ui/button';
import { CandleChart } from '@/registry/ndeko/ui/candle-chart';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';
import { Segments } from '@/registry/ndeko/ui/segments';
import {
  figureOf,
  percentChangeOf,
  TrendText,
} from '@/registry/ndeko/ui/sparkline';
import { Spinner } from '@/registry/ndeko/ui/spinner';

import {
  candlesOf,
  INTERVAL_WORDS,
  INTERVALS,
  listingOf,
  type Interval,
} from './_parts/market';
import { SIMULATED, SymbolCell } from './_parts/panel';

const LISTING = listingOf('HLDN');

const CANDLES = 160;

const LOAD_MS = 450;

const PERIODS = [10, 20, 50];

const FIRST_PERIODS = [20];

const INTERVAL_SEGMENTS = INTERVALS.map((interval) => ({
  value: interval,
  label: interval,
}));

const CARD =
  'bg-card hairline-ring ring-border flex w-full max-w-3xl min-w-0 flex-col gap-3 rounded-xl p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const STAGE =
  'relative transition-opacity duration-200 data-loading:opacity-40';

function withPeriod(periods: readonly number[], period: number, isOn: boolean) {
  return PERIODS.filter((candidate) => {
    if (candidate === period) {
      return isOn;
    }
    return periods.includes(candidate);
  });
}

export default function Trading02() {
  const [wanted, setWanted] = useState<Interval>('1D');
  const [loaded, setLoaded] = useState<Interval>('1D');
  const [periods, setPeriods] = useState(FIRST_PERIODS);
  const [showsVolume, setShowsVolume] = useState(true);
  const candles = useMemo(() => candlesOf(LISTING, loaded, CANDLES), [loaded]);
  const isLoading = wanted !== loaded;

  useEffect(() => {
    if (!isLoading) {
      return;
    }
    const timer = setTimeout(() => setLoaded(wanted), LOAD_MS);
    return () => clearTimeout(timer);
  }, [isLoading, wanted]);

  return (
    <section aria-label='Price chart' className={CARD}>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <div className='flex min-w-0 items-center gap-4'>
          <SymbolCell symbol={LISTING.symbol} name={LISTING.name} />
          <span className='flex flex-col items-end tabular-nums'>
            <span className='text-base leading-5 font-semibold'>
              {figureOf(LISTING.price, 2)}
            </span>
            <TrendText
              value={percentChangeOf(LISTING.previous, LISTING.price)}
              className='text-xs'
            />
          </span>
        </div>
        <Badge variant='secondary'>{SIMULATED}</Badge>
      </div>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <Segments
          value={wanted}
          segments={INTERVAL_SEGMENTS}
          label='Candle interval'
          onValueChange={setWanted}
        />
        <div className='flex items-center gap-2'>
          {isLoading && <Spinner className='size-4' label='Loading candles' />}
          <DropdownMenu>
            <DropdownMenuTrigger
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              <SlidersIcon className='size-3.5' />
              Indicators
              <ChevronDownIcon className='text-muted-foreground size-3.5' />
            </DropdownMenuTrigger>
            <DropdownMenuContent className='min-w-48'>
              {PERIODS.map((period) => (
                <DropdownMenuCheckboxItem
                  key={period}
                  checked={periods.includes(period)}
                  onCheckedChange={(isOn) =>
                    setPeriods(withPeriod(periods, period, isOn))
                  }
                >
                  {`Moving average ${period}`}
                </DropdownMenuCheckboxItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem
                checked={showsVolume}
                onCheckedChange={setShowsVolume}
              >
                Volume
              </DropdownMenuCheckboxItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <div
        className={STAGE}
        aria-busy={isLoading}
        data-loading={isLoading || undefined}
      >
        <CandleChart
          candles={candles}
          label={`${LISTING.symbol}, ${INTERVAL_WORDS[loaded]} candles`}
          averages={periods}
          showsVolume={showsVolume}
        />
      </div>
    </section>
  );
}
