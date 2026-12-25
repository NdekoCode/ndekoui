'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { LoaderCircleIcon, ShieldCheckIcon } from '@/registry/ndeko/lib/icons';
import { countOf } from '@/registry/ndeko/lib/words';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { TokenMark } from '@/registry/ndeko/ui/token-mark';

import {
  Callout,
  EmptyNote,
  Illustrative,
  Panel,
  useWork,
} from './_parts/panel';
import { tokenAmountOf, tokenOf, usdOf } from './_parts/wallet';

const REVOKE_MS = 900;

type Permission = {
  id: number;
  app: string;
  symbol: string;
  limit: number | null;
  lastUsed: string;
};

const PERMISSIONS: readonly Permission[] = [
  {
    id: 1,
    app: 'Pinecone market',
    symbol: 'TRN',
    limit: null,
    lastUsed: 'Not used for 7 months',
  },
  {
    id: 2,
    app: 'Driftwood swap',
    symbol: 'OXD',
    limit: 500,
    lastUsed: 'Used yesterday',
  },
  {
    id: 3,
    app: 'Lantern games',
    symbol: 'QORI',
    limit: 120,
    lastUsed: 'Used 3 weeks ago',
  },
  {
    id: 4,
    app: 'Harbor savings',
    symbol: 'OXD',
    limit: null,
    lastUsed: 'Used 2 days ago',
  },
];

function atRiskOf({ symbol, limit }: Permission) {
  const token = tokenOf(symbol);
  const reachable = Math.min(limit ?? token.balance, token.balance);
  return reachable * token.price;
}

function limitWordsOf({ symbol, limit }: Permission) {
  if (limit === null) {
    return `All your ${symbol}`;
  }
  return `Up to ${tokenAmountOf(limit, symbol)}`;
}

function summaryOf(kept: readonly Permission[]) {
  const unlimited = kept.filter((permission) => permission.limit === null);
  if (unlimited.length === 0) {
    return 'No app has an open limit.';
  }
  const apps = countOf(unlimited.length, 'app');
  return `${apps} can spend a whole balance.`;
}

type PermissionRowProps = {
  permission: Permission;
  isRevoking: boolean;
  disabled: boolean;
  onRevoke: () => void;
};

function PermissionRow({
  permission,
  isRevoking,
  disabled,
  onRevoke,
}: PermissionRowProps) {
  const isOpenEnded = permission.limit === null;
  const atRisk = usdOf(atRiskOf(permission));

  return (
    <li className='flex items-center gap-3 py-2 transition-opacity duration-200 starting:opacity-0'>
      <TokenMark seed={permission.app} badge={permission.symbol} />
      <div className='flex min-w-0 flex-1 flex-col gap-0.5'>
        <div className='flex min-w-0 items-center gap-2'>
          <span className='truncate text-[13px] font-medium'>
            {permission.app}
          </span>
          {isOpenEnded && (
            <Badge variant='warning' className='shrink-0'>
              No limit
            </Badge>
          )}
        </div>
        <span className='text-muted-foreground text-xs text-pretty tabular-nums'>
          {limitWordsOf(permission)}, {atRisk} exposed
        </span>
        <span className='text-muted-foreground truncate text-xs'>
          {permission.lastUsed}
        </span>
      </div>
      <Button
        type='button'
        variant='outline'
        size='sm'
        className='rounded-md'
        aria-label={`Revoke ${permission.app}`}
        disabled={disabled}
        onClick={onRevoke}
      >
        {isRevoking && <LoaderCircleIcon className='size-3.5 animate-spin' />}
        Revoke
      </Button>
    </li>
  );
}

export default function Crypto15() {
  const [kept, setKept] = useState(PERMISSIONS);
  const [targetId, setTargetId] = useState<number | null>(null);
  const isEmpty = kept.length === 0;

  const revoking = useWork(REVOKE_MS, () => {
    const next = kept.filter((permission) => permission.id !== targetId);
    setKept(next);
    toast.success('Permission revoked');
  });

  function revoke(id: number) {
    setTargetId(id);
    revoking.start();
  }

  return (
    <Panel
      title='Apps that can spend'
      hint='They keep this right until you take it back.'
    >
      {isEmpty && (
        <EmptyNote
          icon={<ShieldCheckIcon />}
          title='No app can spend your tokens'
          hint='A new permission shows here the moment you approve it.'
        >
          <Button
            type='button'
            variant='outline'
            onClick={() => setKept(PERMISSIONS)}
          >
            Restore the example
          </Button>
        </EmptyNote>
      )}
      {!isEmpty && (
        <>
          <Callout>{summaryOf(kept)}</Callout>
          <ul className='flex flex-col'>
            {kept.map((permission) => (
              <PermissionRow
                key={permission.id}
                permission={permission}
                isRevoking={revoking.isWorking && targetId === permission.id}
                disabled={revoking.isWorking}
                onRevoke={() => revoke(permission.id)}
              />
            ))}
          </ul>
          <Illustrative text='Each revoke costs a small network fee. Illustrative prices.' />
        </>
      )}
    </Panel>
  );
}
