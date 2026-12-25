'use client';

import { useState } from 'react';

import { MotionNumber } from '@/components/core/motion-number';
import { ChevronDownIcon } from '@/registry/ndeko/lib/icons';
import { Fold } from '@/registry/ndeko/ui/chat-motion';
import { TokenMark } from '@/registry/ndeko/ui/token-mark';

import { Illustrative, LINK_ROW, Panel } from './_parts/panel';
import {
  MONEY,
  NETWORKS,
  TOKENS,
  tokenAmountOf,
  totalOf,
  usdOf,
  type Token,
} from './_parts/wallet';

const SERIES = [
  'var(--series-1)',
  'var(--series-2)',
  'var(--series-3)',
  'var(--series-4)',
];

const SEGMENT =
  'h-full min-w-1 cursor-pointer rounded-sm transition-opacity duration-150 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40 data-dimmed:opacity-30';

const DOT = 'size-2.5 shrink-0 rounded-[3px]';

const TOTAL = totalOf(TOKENS);

type Holding = {
  id: string;
  name: string;
  tokens: readonly Token[];
  total: number;
  share: number;
  shareWords: string;
  color: string;
};

const HOLDINGS: readonly Holding[] = NETWORKS.map((network, index) => {
  const tokens = TOKENS.filter((token) => token.network === network.id);
  const total = totalOf(tokens);
  const share = (total / TOTAL) * 100;
  return {
    id: network.id,
    name: network.name,
    tokens,
    total,
    share,
    shareWords: `${share.toFixed(1)}%`,
    color: SERIES[index],
  };
});

function segmentStyleOf({ color, share }: Holding) {
  return {
    backgroundColor: color,
    flexGrow: share.toFixed(2),
    flexBasis: 0,
  };
}

function shownWordsOf(opened: Holding | null) {
  if (!opened) {
    return 'On four networks';
  }
  return `On ${opened.name}`;
}

type NetworkGroupProps = {
  holding: Holding;
  isOpen: boolean;
  onToggle: () => void;
};

function NetworkGroup({ holding, isOpen, onToggle }: NetworkGroupProps) {
  return (
    <li>
      <button
        type='button'
        aria-expanded={isOpen}
        className={LINK_ROW}
        onClick={onToggle}
      >
        <span
          aria-hidden='true'
          className={DOT}
          style={{ backgroundColor: holding.color }}
        />
        <span className='min-w-0 flex-1 truncate text-[13px] font-medium'>
          {holding.name}
        </span>
        <span className='text-muted-foreground text-xs tabular-nums'>
          {holding.shareWords}
        </span>
        <span className='w-20 text-end text-[13px] tabular-nums'>
          {usdOf(holding.total)}
        </span>
        <ChevronDownIcon className='text-muted-foreground size-4 shrink-0 transition-[rotate] duration-150 in-aria-expanded:rotate-180' />
      </button>
      <Fold open={isOpen}>
        <ul className='flex flex-col gap-2 px-2.5 ps-8 pt-1 pb-3'>
          {holding.tokens.map((token) => (
            <li
              key={token.symbol}
              className='flex items-center gap-2 text-[13px]'
            >
              <TokenMark seed={token.symbol} size='xs' />
              <span className='min-w-0 flex-1 truncate'>{token.name}</span>
              <span className='text-muted-foreground tabular-nums'>
                {tokenAmountOf(token.balance, token.symbol)}
              </span>
            </li>
          ))}
        </ul>
      </Fold>
    </li>
  );
}

export default function Crypto19() {
  const [opened, setOpened] = useState<Holding | null>(null);
  const shownTotal = opened?.total ?? TOTAL;

  function toggle(holding: Holding) {
    if (opened === holding) {
      setOpened(null);
      return;
    }
    setOpened(holding);
  }

  function isDimmed(holding: Holding) {
    return opened !== null && opened !== holding;
  }

  return (
    <Panel title='Portfolio by network'>
      <div className='flex flex-col gap-0.5'>
        <MotionNumber
          value={shownTotal}
          format={MONEY}
          className='text-3xl font-semibold tabular-nums'
        />
        <span aria-live='polite' className='text-muted-foreground text-xs'>
          {shownWordsOf(opened)}
        </span>
      </div>
      <div
        role='group'
        aria-label='Share of each network'
        className='flex h-8 w-full gap-1'
      >
        {HOLDINGS.map((holding) => (
          <button
            key={holding.id}
            type='button'
            aria-label={`${holding.name}, ${holding.shareWords}`}
            aria-pressed={opened === holding}
            data-dimmed={isDimmed(holding) || undefined}
            className={SEGMENT}
            style={segmentStyleOf(holding)}
            onClick={() => toggle(holding)}
          />
        ))}
      </div>
      <ul className='-mx-2.5 flex flex-col'>
        {HOLDINGS.map((holding) => (
          <NetworkGroup
            key={holding.id}
            holding={holding}
            isOpen={opened === holding}
            onToggle={() => toggle(holding)}
          />
        ))}
      </ul>
      <Illustrative />
    </Panel>
  );
}
