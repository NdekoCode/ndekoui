import {
  ArrowDownLeftIcon,
  ArrowLeftRightIcon,
  ArrowUpRightIcon,
  XIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';

import { tokenAmountOf } from './wallet';

type MoveKind = 'sent' | 'received' | 'swapped' | 'failed';

type Activity = {
  id: number;
  kind: MoveKind;
  day: string;
  time: string;
  party: string;
  symbol: string;
  amount: number;
};

export const ACTIVITY: readonly Activity[] = [
  {
    id: 1,
    kind: 'received',
    day: 'Today',
    time: '14:02',
    party: 'Ines Varga',
    symbol: 'TRN',
    amount: 1.75,
  },
  {
    id: 2,
    kind: 'swapped',
    day: 'Today',
    time: '09:41',
    party: 'TRN for VELD',
    symbol: 'VELD',
    amount: 38.1,
  },
  {
    id: 3,
    kind: 'sent',
    day: 'Yesterday',
    time: '18:31',
    party: 'Studio rent',
    symbol: 'OXD',
    amount: 420,
  },
  {
    id: 4,
    kind: 'failed',
    day: 'Yesterday',
    time: '18:26',
    party: 'Studio rent',
    symbol: 'OXD',
    amount: 420,
  },
  {
    id: 5,
    kind: 'sent',
    day: 'Monday 14 December',
    time: '11:15',
    party: 'Tomas Lindqvist',
    symbol: 'FRNL',
    amount: 4.5,
  },
];

const VERBS: Record<MoveKind, string> = {
  sent: 'Sent',
  received: 'Received',
  swapped: 'Swapped',
  failed: 'Failed',
};

const INKS: Record<MoveKind, string> = {
  sent: 'text-foreground',
  received: 'text-success-foreground',
  swapped: 'text-success-foreground',
  failed: 'text-muted-foreground line-through',
};

const SIGNS: Record<MoveKind, string> = {
  sent: '-',
  received: '+',
  swapped: '+',
  failed: '',
};

const ICONS = {
  sent: ArrowUpRightIcon,
  received: ArrowDownLeftIcon,
  swapped: ArrowLeftRightIcon,
  failed: XIcon,
};

const GLYPH =
  'bg-foreground/[0.05] text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-lg [&>svg]:size-4';

function shownAmountOf(activity: Activity, isHidden: boolean) {
  if (isHidden) {
    return '••••';
  }
  const amount = tokenAmountOf(activity.amount, activity.symbol);
  return `${SIGNS[activity.kind]}${amount}`;
}

type Day = {
  name: string;
  moves: Activity[];
};

export function daysOf(moves: readonly Activity[]) {
  const days: Day[] = [];
  for (const activity of moves) {
    const openDay = days.at(-1);
    if (openDay?.name === activity.day) {
      openDay.moves.push(activity);
      continue;
    }
    days.push({ name: activity.day, moves: [activity] });
  }
  return days;
}

type MoveSummaryProps = {
  activity: Activity;
  isHidden: boolean;
};

export function MoveSummary({ activity, isHidden }: MoveSummaryProps) {
  const { kind, party, time } = activity;
  const Icon = ICONS[kind];

  return (
    <>
      <span aria-hidden='true' className={GLYPH}>
        <Icon />
      </span>
      <span className='flex min-w-0 flex-1 flex-col'>
        <span className='truncate text-[13px] font-medium'>{party}</span>
        <span className='text-muted-foreground text-xs tabular-nums'>
          {`${VERBS[kind]}, ${time}`}
        </span>
      </span>
      <span className={cn('shrink-0 text-[13px] tabular-nums', INKS[kind])}>
        {shownAmountOf(activity, isHidden)}
      </span>
    </>
  );
}
