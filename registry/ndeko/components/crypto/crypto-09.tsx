'use client';

import { useState } from 'react';

import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { Fold } from '@/registry/ndeko/ui/chat-motion';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';

import {
  ACTIVITY,
  MoveSummary,
  daysOf,
  type Activity,
  type MoveKind,
} from './_parts/activity';
import { DetailRow, Illustrative, LINK_ROW, Panel } from './_parts/panel';
import { networkOf, tokenOf, usdOf } from './_parts/wallet';

const FIRST_PAGE = 6;

type Filter = 'all' | 'sent' | 'received' | 'failed';

const FILTERS: readonly Segment<Filter>[] = [
  { value: 'all', label: 'All' },
  { value: 'sent', label: 'Sent' },
  { value: 'received', label: 'Received' },
  { value: 'failed', label: 'Failed' },
];

function foundMoves(filter: Filter) {
  if (filter === 'all') {
    return ACTIVITY;
  }
  return ACTIVITY.filter((activity) => activity.kind === filter);
}

function shownMoves(found: readonly Activity[], showsAll: boolean) {
  if (showsAll) {
    return found;
  }
  return found.slice(0, FIRST_PAGE);
}

function noteOf(kind: MoveKind) {
  if (kind === 'failed') {
    return 'Out of fee. Nothing left the wallet.';
  }
  return 'Final, 12 confirmations.';
}

type ActivityRowProps = {
  activity: Activity;
  isOpen: boolean;
  onToggle: () => void;
};

function ActivityRow({ activity, isOpen, onToggle }: ActivityRowProps) {
  const token = tokenOf(activity.symbol);
  const network = networkOf(token.network);
  const worth = usdOf(activity.amount * token.price);

  return (
    <li>
      <button
        type='button'
        aria-expanded={isOpen}
        className={LINK_ROW}
        onClick={onToggle}
      >
        <MoveSummary activity={activity} />
      </button>
      <Fold open={isOpen}>
        <div className='bg-foreground/[0.03] mx-2.5 mb-2 flex flex-col gap-2 rounded-lg p-3'>
          <DetailRow label='Network'>{network.name}</DetailRow>
          <DetailRow label='Worth'>{worth}</DetailRow>
          <DetailRow label='State'>{noteOf(activity.kind)}</DetailRow>
        </div>
      </Fold>
    </li>
  );
}

export default function Crypto09() {
  const [filter, setFilter] = useState<Filter>('all');
  const [showsAll, setShowsAll] = useState(false);
  const [openedId, setOpenedId] = useState<number | null>(null);
  const found = foundMoves(filter);
  const shown = shownMoves(found, showsAll);
  const hiddenCount = found.length - shown.length;

  function changeFilter(next: Filter) {
    setOpenedId(null);
    setFilter(next);
  }

  function toggle(id: number) {
    if (openedId === id) {
      setOpenedId(null);
      return;
    }
    setOpenedId(id);
  }

  return (
    <Panel title='Activity'>
      <Segments
        value={filter}
        segments={FILTERS}
        label='Kind of transaction'
        onValueChange={changeFilter}
      />
      {daysOf(shown).map((day) => (
        <section key={day.name} className='flex flex-col gap-1'>
          <h4 className='text-muted-foreground text-xs'>{day.name}</h4>
          <ul className='-mx-2.5 flex flex-col'>
            {day.moves.map((activity) => (
              <ActivityRow
                key={activity.id}
                activity={activity}
                isOpen={openedId === activity.id}
                onToggle={() => toggle(activity.id)}
              />
            ))}
          </ul>
        </section>
      ))}
      {hiddenCount > 0 && (
        <Button
          type='button'
          variant='outline'
          className='w-full'
          onClick={() => setShowsAll(true)}
        >
          Show {countOf(hiddenCount, 'older transaction')}
        </Button>
      )}
      <Illustrative text='Illustrative transactions and prices' />
    </Panel>
  );
}
