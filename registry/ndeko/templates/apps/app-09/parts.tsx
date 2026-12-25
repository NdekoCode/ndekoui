'use client';

import {
  ArrowDownLeftIcon,
  ArrowUpRightIcon,
  ExchangeIcon,
  type Icon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';

import {
  TOKENS,
  type Move,
  type MoveKind,
  type MoveState,
  type Token,
} from './data';
import { moveWordsOf, type Wallet } from './model';

export const CARD =
  'bg-card hairline-ring ring-border rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

export const TOKEN_CHOICES = TOKENS.map((token) => token.symbol);

const KIND_ICON: Record<MoveKind, Icon> = {
  received: ArrowDownLeftIcon,
  sent: ArrowUpRightIcon,
  swapped: ExchangeIcon,
};

const LINE_LOOK: Record<MoveState, string> = {
  pending: 'text-warning-foreground truncate text-xs',
  done: 'text-muted-foreground truncate text-xs',
  failed: 'text-destructive-ink truncate text-xs',
};

type TokenMarkProps = {
  token: Token;
};

export function TokenMark({ token }: TokenMarkProps) {
  const { series, symbol } = token;
  const tint = {
    backgroundColor: `color-mix(in oklab, ${series} 22%, var(--card))`,
    color: `color-mix(in oklab, ${series} 50%, var(--foreground))`,
  };

  return (
    <span
      aria-hidden='true'
      className='flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold'
      style={tint}
    >
      {symbol.charAt(0)}
    </span>
  );
}

type MoveItemProps = {
  wallet: Wallet;
  move: Move;
};

export function MoveItem({ wallet, move }: MoveItemProps) {
  const KindIcon = KIND_ICON[move.kind];
  const { title, line, amount, worth } = moveWordsOf(wallet, move);

  return (
    <li className='flex items-center gap-3 px-3 py-2.5 text-[13px]'>
      <span
        aria-hidden='true'
        className='bg-foreground/[0.06] text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-full [&>svg]:size-4'
      >
        <KindIcon />
      </span>
      <span className='flex min-w-0 flex-1 flex-col'>
        <span className='truncate font-medium'>{title}</span>
        <span className={LINE_LOOK[move.state]}>{line}</span>
      </span>
      <span className='flex shrink-0 flex-col text-end tabular-nums'>
        <span className='font-medium'>{amount}</span>
        <span className='text-muted-foreground text-xs'>{worth}</span>
      </span>
    </li>
  );
}

type DetailRowProps = {
  label: string;
  value: string;
};

export function DetailRow({ label, value }: DetailRowProps) {
  return (
    <div className='flex items-baseline justify-between gap-4 text-[13px]'>
      <dt className='text-muted-foreground'>{label}</dt>
      <dd className='min-w-0 truncate text-end font-medium tabular-nums'>
        {value}
      </dd>
    </div>
  );
}

type PageCardProps = {
  title: string;
  line: string;
  children: React.ReactNode;
};

export function PageCard({ title, line, children }: PageCardProps) {
  return (
    <section
      aria-label={title}
      className={cn(CARD, 'mx-auto flex w-full max-w-md flex-col gap-5 p-5')}
    >
      <div className='flex flex-col gap-0.5'>
        <h1 className='text-base font-semibold'>{title}</h1>
        <p className='text-muted-foreground text-[13px] text-pretty'>{line}</p>
      </div>
      {children}
    </section>
  );
}
