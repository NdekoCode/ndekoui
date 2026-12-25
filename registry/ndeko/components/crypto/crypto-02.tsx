'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import {
  ArrowDownLeftIcon,
  ArrowLeftRightIcon,
  ArrowUpRightIcon,
  EyeIcon,
  EyeOffIcon,
} from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import { Swap } from '@/registry/ndeko/ui/chat-motion';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';

import { TrendChart } from './_parts/chart';
import { Illustrative, Panel } from './_parts/panel';
import {
  TOKENS,
  WALLET_NAME,
  changeInkOf,
  percentOf,
  totalOf,
  usdOf,
} from './_parts/wallet';

type Span = 'week' | 'month' | 'year';

const TOTAL = totalOf(TOKENS);

const HISTORY: Record<Span, readonly number[]> = {
  week: [3418, 3457, 3431, 3521, 3505, 3555, TOTAL],
  month: [3197, 3252, 3183, 3310, 3361, 3295, 3382, 3467, 3521, TOTAL],
  year: [
    2426,
    2622,
    2542,
    2732,
    2952,
    2881,
    2815,
    3021,
    3161,
    3077,
    3365,
    TOTAL,
  ],
};

const SPAN_WORDS: Record<Span, string> = {
  week: 'this week',
  month: 'this month',
  year: 'this year',
};

const SPANS: readonly Segment<Span>[] = [
  { value: 'week', label: '1W' },
  { value: 'month', label: '1M' },
  { value: 'year', label: '1Y' },
];

const MASK = '••••••';

function changeOf(span: Span) {
  const [first] = HISTORY[span];
  const amount = TOTAL - first;
  const percent = (amount / first) * 100;
  return { amount, percent };
}

function moveWordsOf(span: Span) {
  const change = changeOf(span);
  const amount = usdOf(Math.abs(change.amount));
  const percent = percentOf(change.percent);
  return `${percent} (${amount}) ${SPAN_WORDS[span]}`;
}

function chartLabelOf(span: Span, isHidden: boolean) {
  if (isHidden) {
    return 'Balance over the period, amounts hidden';
  }
  return `Balance over the period: ${moveWordsOf(span)}`;
}

function hideLabelOf(isHidden: boolean) {
  if (isHidden) {
    return 'Show amounts';
  }
  return 'Hide amounts';
}

export default function Crypto02() {
  const [isHidden, setIsHidden] = useState(false);
  const [span, setSpan] = useState<Span>('month');
  const ink = changeInkOf(changeOf(span).amount);
  const glyphKey = String(isHidden);

  return (
    <Panel
      title={WALLET_NAME}
      className='max-w-sm'
      action={
        <Button
          type='button'
          variant='ghost'
          size='icon-sm'
          aria-label={hideLabelOf(isHidden)}
          aria-pressed={isHidden}
          className='text-muted-foreground'
          onClick={() => setIsHidden(!isHidden)}
        >
          <Swap swapKey={glyphKey}>
            {isHidden && <EyeOffIcon />}
            {!isHidden && <EyeIcon />}
          </Swap>
        </Button>
      }
    >
      <div className='flex flex-col gap-1'>
        <Swap
          swapKey={glyphKey}
          className='text-3xl font-semibold tabular-nums'
        >
          {isHidden && <span aria-label='Amount hidden'>{MASK}</span>}
          {!isHidden && usdOf(TOTAL)}
        </Swap>
        <p className='text-xs tabular-nums'>
          {isHidden && (
            <span className='text-muted-foreground'>
              Amounts are hidden on this device
            </span>
          )}
          {!isHidden && <span className={ink}>{moveWordsOf(span)}</span>}
        </p>
      </div>
      <TrendChart
        values={HISTORY[span]}
        label={chartLabelOf(span, isHidden)}
        className='h-24'
      />
      <div className='flex items-center justify-between gap-3'>
        <Segments
          value={span}
          segments={SPANS}
          label='Period'
          onValueChange={setSpan}
        />
        <Illustrative />
      </div>
      <div className='grid grid-cols-3 gap-2'>
        <Button
          type='button'
          size='lg'
          onClick={() => toast('The send screen would open here')}
        >
          <ArrowUpRightIcon />
          Send
        </Button>
        <Button
          type='button'
          variant='outline'
          size='lg'
          onClick={() => toast('The receive screen would open here')}
        >
          <ArrowDownLeftIcon />
          Receive
        </Button>
        <Button
          type='button'
          variant='outline'
          size='lg'
          onClick={() => toast('The swap screen would open here')}
        >
          <ArrowLeftRightIcon />
          Swap
        </Button>
      </div>
    </Panel>
  );
}
