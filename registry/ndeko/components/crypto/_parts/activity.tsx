import {
  ArrowDownLeftIcon,
  ArrowLeftRightIcon,
  ArrowUpRightIcon,
  XIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';

import { tokenAmountOf } from './wallet';

export type MoveKind = 'sent' | 'received' | 'swapped' | 'failed';

export type Activity = {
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
  {
    id: 6,
    kind: 'received',
    day: 'Monday 14 December',
    time: '08:03',
    party: 'Savings vault',
    symbol: 'LMTH',
    amount: 11.4,
  },
  {
    id: 7,
    kind: 'swapped',
    day: 'Friday 11 December',
    time: '20:48',
    party: 'OXD for QORI',
    symbol: 'QORI',
    amount: 390,
  },
  {
    id: 8,
    kind: 'received',
    day: 'Friday 11 December',
    time: '16:20',
    party: 'Mara Oduya',
    symbol: 'TRN',
    amount: 6.2,
  },
  {
    id: 9,
    kind: 'sent',
    day: 'Friday 11 December',
    time: '10:05',
    party: 'Ines Varga',
    symbol: 'VELD',
    amount: 25,
  },
];

export type Day = {
  name: string;
  moves: Activity[];
};

const VERB: Record<MoveKind, string> = {
  sent: 'Sent',
  received: 'Received',
  swapped: 'Swapped',
  failed: 'Failed',
};

const SIGN: Record<MoveKind, string> = {
  sent: '-',
  received: '+',
  swapped: '+',
  failed: '',
};

const MOVE_INK: Record<MoveKind, string> = {
  sent: 'text-foreground',
  received: 'text-success-foreground',
  swapped: 'text-success-foreground',
  failed: 'text-muted-foreground line-through',
};

const MOVE_ICON: Record<MoveKind, React.ReactNode> = {
  sent: <ArrowUpRightIcon />,
  received: <ArrowDownLeftIcon />,
  swapped: <ArrowLeftRightIcon />,
  failed: <XIcon />,
};

export function signedAmountOf(activity: Activity) {
  const amount = tokenAmountOf(activity.amount, activity.symbol);
  return `${SIGN[activity.kind]}${amount}`;
}

function shownAmountOf(activity: Activity, isHidden: boolean) {
  if (isHidden) {
    return '••••';
  }
  return signedAmountOf(activity);
}

export function daysOf(moves: readonly Activity[]) {
  const days: Day[] = [];
  for (const activity of moves) {
    const lastDay = days.at(-1);
    if (lastDay?.name === activity.day) {
      lastDay.moves.push(activity);
      continue;
    }
    days.push({ name: activity.day, moves: [activity] });
  }
  return days;
}

const GLYPH =
  'bg-foreground/[0.05] text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-lg [&>svg]:size-4';

type MoveSummaryProps = {
  activity: Activity;
  isHidden?: boolean;
};

export function MoveSummary({ activity, isHidden = false }: MoveSummaryProps) {
  const { kind, party, time } = activity;

  return (
    <>
      <span aria-hidden='true' className={GLYPH}>
        {MOVE_ICON[kind]}
      </span>
      <span className='flex min-w-0 flex-1 flex-col'>
        <span className='truncate text-[13px] font-medium'>{party}</span>
        <span className='text-muted-foreground text-xs tabular-nums'>
          {VERB[kind]}, {time}
        </span>
      </span>
      <span className={cn('shrink-0 text-[13px] tabular-nums', MOVE_INK[kind])}>
        {shownAmountOf(activity, isHidden)}
      </span>
    </>
  );
}
