'use client';

import { EyeIcon, EyeOffIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';

import { TOKENS } from './data';
import { changeOf, moneyOf } from './format';
import { curveOf } from './geometry';
import {
  balanceValuesOf,
  balanceWorthOf,
  goTo,
  holdingLabelOf,
  masked,
  periodChangeOf,
  periodTextOf,
  sendToken,
  totalOf,
  type Page,
  type Period,
  type WalletProps,
} from './model';
import { CARD, TokenMark } from './parts';

const PERIODS: Segment<Period>[] = [
  { value: '1W', label: '1W' },
  { value: '1M', label: '1M' },
  { value: '3M', label: '3M' },
  { value: '1Y', label: '1Y' },
];

function changeLookOf(isUp: boolean) {
  if (isUp) {
    return 'text-success-foreground text-xs';
  }
  return 'text-destructive-ink text-xs';
}

function eyeLabelOf(isHidden: boolean) {
  if (isHidden) {
    return 'Show amounts';
  }
  return 'Hide amounts';
}

type TokenButtonProps = WalletProps & {
  index: number;
};

function TokenButton({ wallet, act, index }: TokenButtonProps) {
  const token = TOKENS[index];
  const worth = moneyOf(balanceWorthOf(wallet, index));

  return (
    <li>
      <button
        type='button'
        title={`Send ${token.name}`}
        onClick={() => act((current) => sendToken(current, index))}
        className='hover:bg-foreground/[0.03] focus-visible:ring-ring/25 flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-start text-[13px] transition-colors duration-150 outline-none focus-visible:ring-[3px]'
      >
        <TokenMark token={token} />
        <span className='flex min-w-0 flex-1 flex-col'>
          <span className='truncate font-medium'>{token.name}</span>
          <span className='text-muted-foreground truncate text-xs tabular-nums'>
            {holdingLabelOf(wallet, index)}
          </span>
        </span>
        <span className='flex flex-col text-end tabular-nums'>
          <span className='font-medium'>{masked(wallet, worth)}</span>
          <span className={changeLookOf(token.dayChange >= 0)}>
            {changeOf(token.dayChange)}
          </span>
        </span>
      </button>
    </li>
  );
}

export function HomePage({ wallet, act }: WalletProps) {
  const { isHidden } = wallet;
  const total = moneyOf(totalOf(wallet));
  const isUp = periodChangeOf(wallet) >= 0;
  const curve = curveOf(balanceValuesOf(wallet));

  function toggleHidden() {
    act((current) => ({ ...current, isHidden: !current.isHidden }));
  }

  function changePeriod(period: Period) {
    act((current) => ({ ...current, period }));
  }

  function show(page: Page) {
    act((current) => goTo(current, page));
  }

  return (
    <>
      <section aria-label='Balance' className={cn(CARD, 'overflow-hidden')}>
        <div className='flex items-start justify-between gap-3 px-4 pt-4'>
          <div className='flex min-w-0 flex-col gap-1'>
            <h1 className='text-muted-foreground text-xs'>Total balance</h1>
            <p className='text-3xl font-semibold tabular-nums'>
              {masked(wallet, total)}
            </p>
            <p className={cn('tabular-nums', changeLookOf(isUp))}>
              {periodTextOf(wallet)}
            </p>
          </div>
          <Button
            variant='ghost'
            size='icon'
            aria-label={eyeLabelOf(isHidden)}
            onClick={toggleHidden}
          >
            {isHidden && <EyeOffIcon />}
            {!isHidden && <EyeIcon />}
          </Button>
        </div>
        <svg
          viewBox='0 0 100 40'
          preserveAspectRatio='none'
          aria-hidden='true'
          className='mt-4 block h-32 w-full'
        >
          <path d={curve.area} className='fill-primary/10' />
          <path
            d={curve.line}
            vectorEffect='non-scaling-stroke'
            className='stroke-primary fill-none stroke-[1.5px]'
          />
        </svg>
        <div className='flex justify-center p-3'>
          <Segments
            label='Period'
            value={wallet.period}
            segments={PERIODS}
            onValueChange={changePeriod}
          />
        </div>
      </section>
      <div className='grid grid-cols-3 gap-2'>
        <Button onClick={() => show('send')}>Send</Button>
        <Button variant='secondary' onClick={() => show('receive')}>
          Receive
        </Button>
        <Button variant='secondary' onClick={() => show('swap')}>
          Swap
        </Button>
      </div>
      <section aria-label='Tokens' className={cn(CARD, 'p-1')}>
        <ul>
          {TOKENS.map((token, index) => (
            <TokenButton
              key={token.symbol}
              wallet={wallet}
              act={act}
              index={index}
            />
          ))}
        </ul>
      </section>
    </>
  );
}
