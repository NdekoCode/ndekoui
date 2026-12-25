'use client';

import { cn } from '@/registry/ndeko/lib/utils';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';

import {
  filteredMovesOf,
  type MoveFilter,
  type Wallet,
  type WalletProps,
} from './model';
import { CARD, MoveItem } from './parts';

const RECENT = 5;

const FILTERS: Segment<MoveFilter>[] = [
  { value: 'all', label: 'All' },
  { value: 'received', label: 'Received' },
  { value: 'sent', label: 'Sent' },
  { value: 'swapped', label: 'Swaps' },
];

export function ActivityPage({ wallet, act }: WalletProps) {
  const moves = filteredMovesOf(wallet);
  const isEmpty = moves.length === 0;

  function changeFilter(moveFilter: MoveFilter) {
    act((current) => ({ ...current, moveFilter }));
  }

  return (
    <>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <h1 className='text-base font-semibold'>Activity</h1>
        <Segments
          label='Kind'
          value={wallet.moveFilter}
          segments={FILTERS}
          onValueChange={changeFilter}
        />
      </div>
      <section aria-label='Transfers' className={cn(CARD, 'p-1')}>
        {isEmpty && (
          <p className='text-muted-foreground px-4 py-12 text-center text-[13px]'>
            Nothing of this kind yet.
          </p>
        )}
        <ul>
          {moves.map((move) => (
            <MoveItem key={move.id} wallet={wallet} move={move} />
          ))}
        </ul>
      </section>
    </>
  );
}

type RecentAsideProps = {
  wallet: Wallet;
};

export function RecentAside({ wallet }: RecentAsideProps) {
  const moves = wallet.moves.slice(0, RECENT);

  return (
    <aside
      aria-label='Recent activity'
      className='hidden w-88 shrink-0 overflow-y-auto py-6 pe-5 @5xl:block'
    >
      <h2 className='px-3 pb-2 text-sm font-medium'>Recent</h2>
      <ul>
        {moves.map((move) => (
          <MoveItem key={move.id} wallet={wallet} move={move} />
        ))}
      </ul>
    </aside>
  );
}
