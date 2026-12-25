'use client';

import { useState } from 'react';

import {
  CheckIcon,
  ChevronDownIcon,
  LoaderCircleIcon,
} from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import { Fold } from '@/registry/ndeko/ui/chat-motion';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/registry/ndeko/ui/popover';
import { TokenMark } from '@/registry/ndeko/ui/token-mark';

import { pickedRowOf, useWork } from './_parts/panel';
import {
  NETWORKS,
  minutesOf,
  networkOf,
  usdOf,
  type Network,
} from './_parts/wallet';

const SWITCH_MS = 800;

const UNREACHABLE = 'quorin';

function speedWordsOf(network: Network) {
  const wait = minutesOf(network.minutes);
  const fee = usdOf(network.feeUsd);
  return `${wait}, fee near ${fee}`;
}

function canReach(id: string, attempts: number) {
  return id !== UNREACHABLE || attempts > 1;
}

type NetworkRowProps = {
  network: Network;
  isCurrent: boolean;
  isJoining: boolean;
  onPick: () => void;
};

function NetworkRow({
  network,
  isCurrent,
  isJoining,
  onPick,
}: NetworkRowProps) {
  const showsCheck = isCurrent && !isJoining;

  return (
    <button
      type='button'
      aria-pressed={isCurrent}
      className={pickedRowOf(isCurrent)}
      onClick={onPick}
    >
      <TokenMark seed={network.id} />
      <span className='flex min-w-0 flex-1 flex-col'>
        <span className='truncate text-[13px] font-medium'>{network.name}</span>
        <span className='text-muted-foreground truncate text-xs'>
          {speedWordsOf(network)}
        </span>
      </span>
      {isJoining && (
        <LoaderCircleIcon className='text-muted-foreground size-4 animate-spin' />
      )}
      {showsCheck && <CheckIcon className='text-primary-ink size-4' />}
    </button>
  );
}

export default function Crypto10() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentId, setCurrentId] = useState('tarnway');
  const [wantedId, setWantedId] = useState('tarnway');
  const [attempts, setAttempts] = useState(0);
  const [hasFailed, setHasFailed] = useState(false);
  const current = networkOf(currentId);

  const joining = useWork(SWITCH_MS, () => {
    if (!canReach(wantedId, attempts)) {
      setHasFailed(true);
      return;
    }
    setAttempts(0);
    setCurrentId(wantedId);
    setIsOpen(false);
  });

  function join(id: string) {
    const isNew = id !== wantedId;
    if (isNew) {
      setAttempts(1);
    } else {
      setAttempts(attempts + 1);
    }
    setWantedId(id);
    setHasFailed(false);
    joining.start();
  }

  return (
    <Popover open={isOpen} onOpenChange={(next) => setIsOpen(next)}>
      <PopoverTrigger
        render={<Button variant='outline' size='lg' />}
        aria-label={`Network: ${current.name}`}
      >
        <TokenMark seed={current.id} size='sm' />
        <span className='max-w-40 truncate'>{current.name}</span>
        <ChevronDownIcon className='text-muted-foreground size-4' />
      </PopoverTrigger>
      <PopoverContent
        align='start'
        className='w-72 max-w-[calc(100vw-2rem)] p-1.5'
      >
        <div className='flex flex-col gap-0.5'>
          {NETWORKS.map((network) => (
            <NetworkRow
              key={network.id}
              network={network}
              isCurrent={network.id === currentId}
              isJoining={joining.isWorking && network.id === wantedId}
              onPick={() => join(network.id)}
            />
          ))}
        </div>
        <Fold open={hasFailed}>
          <div
            role='alert'
            className='bg-destructive/10 text-destructive-ink mt-1.5 flex flex-col items-start gap-2 rounded-lg p-3 text-xs'
          >
            <p>
              {networkOf(wantedId).name} does not answer. You are still on the
              previous network.
            </p>
            <Button
              type='button'
              variant='outline'
              size='sm'
              className='rounded-md'
              onClick={() => join(wantedId)}
            >
              Try again
            </Button>
          </div>
        </Fold>
      </PopoverContent>
    </Popover>
  );
}
