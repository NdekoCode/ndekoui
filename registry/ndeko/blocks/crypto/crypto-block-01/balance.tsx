'use client';

import { toast } from 'sonner';

import {
  ArrowUpRightIcon,
  EyeIcon,
  EyeOffIcon,
  QrCodeIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { Swap } from '@/registry/ndeko/ui/chat-motion';

import { TrendChart } from './chart';
import { changeWords, HISTORY, TOTAL_VALUE } from './data';
import { Illustrative, SURFACE } from './panel';
import { usdOf } from './wallet';

function hideLabelOf(isHidden: boolean) {
  if (isHidden) {
    return 'Show amounts';
  }
  return 'Hide amounts';
}

type BalanceProps = {
  isHidden: boolean;
  onHiddenChange: (isHidden: boolean) => void;
  onReceive: () => void;
};

export function Balance({ isHidden, onHiddenChange, onReceive }: BalanceProps) {
  return (
    <section
      aria-label='Balance'
      className={cn(SURFACE, 'flex flex-col gap-4 p-5')}
    >
      <div className='flex items-start justify-between gap-3'>
        <div className='flex min-w-0 flex-col gap-1'>
          <span className='text-muted-foreground text-[13px]'>
            Total balance
          </span>
          <Swap
            swapKey={String(isHidden)}
            className='text-3xl font-semibold tabular-nums sm:text-4xl'
          >
            {isHidden && <span aria-label='Amount hidden'>••••••</span>}
            {!isHidden && usdOf(TOTAL_VALUE)}
          </Swap>
          {!isHidden && (
            <span className='text-success-foreground text-xs tabular-nums'>
              {changeWords()}
            </span>
          )}
        </div>
        <Button
          variant='ghost'
          size='icon-sm'
          aria-label={hideLabelOf(isHidden)}
          aria-pressed={isHidden}
          className='text-muted-foreground'
          onClick={() => onHiddenChange(!isHidden)}
        >
          {isHidden && <EyeOffIcon />}
          {!isHidden && <EyeIcon />}
        </Button>
      </div>
      <TrendChart
        values={HISTORY}
        label='Balance over two weeks, rising'
        className='h-28'
      />
      <div className='grid grid-cols-2 gap-2 sm:flex'>
        <Button
          size='lg'
          onClick={() => toast.message('The send screen would open here')}
        >
          <ArrowUpRightIcon />
          Send
        </Button>
        <Button variant='outline' size='lg' onClick={onReceive}>
          <QrCodeIcon />
          Receive
        </Button>
      </div>
      <Illustrative />
    </section>
  );
}
