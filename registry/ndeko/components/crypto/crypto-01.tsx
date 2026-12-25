'use client';

import { useState } from 'react';

import {
  ChevronRightIcon,
  UnlinkIcon,
  WalletIcon,
} from '@/registry/ndeko/lib/icons';
import { AddressText, shortAddressOf } from '@/registry/ndeko/ui/address-text';
import { Button } from '@/registry/ndeko/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/registry/ndeko/ui/dialog';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import { TokenMark } from '@/registry/ndeko/ui/token-mark';

import { Callout, LINK_ROW, useWork } from './_parts/panel';
import { WALLET_ADDRESS } from './_parts/wallet';

const CONNECT_MS = 1300;

const TILE =
  'keycap-3d flex size-9 shrink-0 items-center justify-center rounded-lg';

type Wallet = {
  id: string;
  name: string;
  hint: string;
  isLocked: boolean;
};

const WALLETS: readonly Wallet[] = [
  {
    id: 'alder',
    name: 'Alder',
    hint: 'Found in this browser',
    isLocked: false,
  },
  {
    id: 'pocketfern',
    name: 'Pocketfern',
    hint: 'Opens on your phone',
    isLocked: false,
  },
  {
    id: 'stonekey',
    name: 'Stonekey',
    hint: 'Hardware key, plug it in first',
    isLocked: true,
  },
  {
    id: 'harbor-vault',
    name: 'Harbor vault',
    hint: 'Shared wallet for a team',
    isLocked: false,
  },
];

type Stage =
  | { kind: 'choosing' }
  | { kind: 'asking'; wallet: Wallet }
  | { kind: 'refused'; wallet: Wallet }
  | { kind: 'connected'; wallet: Wallet };

const CHOOSING: Stage = { kind: 'choosing' };

const TEXT: Record<Stage['kind'], string> = {
  choosing:
    'The app sees your address and balances. It cannot move anything without your approval.',
  asking: 'Approve the request in your wallet. This window follows on its own.',
  refused:
    'The device is locked. Unlock it, keep it plugged in, then ask again.',
  connected: 'Each payment or signature will still ask for your approval.',
};

function stageAfter(wallet: Wallet, attempts: number): Stage {
  const isRefused = wallet.isLocked && attempts < 2;
  if (isRefused) {
    return { kind: 'refused', wallet };
  }
  return { kind: 'connected', wallet };
}

function titleOf(stage: Stage) {
  switch (stage.kind) {
    case 'choosing':
      return 'Connect a wallet';
    case 'asking':
      return `Waiting for ${stage.wallet.name}`;
    case 'refused':
      return `${stage.wallet.name} did not answer`;
    case 'connected':
      return `${stage.wallet.name} is connected`;
  }
}

type WalletRowProps = {
  wallet: Wallet;
  onPick: (wallet: Wallet) => void;
};

function WalletRow({ wallet, onPick }: WalletRowProps) {
  return (
    <button type='button' className={LINK_ROW} onClick={() => onPick(wallet)}>
      <span className={TILE}>
        <TokenMark seed={wallet.id} size='sm' />
      </span>
      <span className='flex min-w-0 flex-1 flex-col'>
        <span className='truncate text-[13px] font-medium'>{wallet.name}</span>
        <span className='text-muted-foreground truncate text-xs'>
          {wallet.hint}
        </span>
      </span>
      <ChevronRightIcon className='text-muted-foreground size-4 shrink-0' />
    </button>
  );
}

type StageBodyProps = {
  stage: Stage;
  onAsk: (wallet: Wallet) => void;
  onStartOver: () => void;
  onLeave: () => void;
};

function StageBody({ stage, onAsk, onStartOver, onLeave }: StageBodyProps) {
  switch (stage.kind) {
    case 'choosing':
      return (
        <div className='-mx-2.5 flex flex-col gap-0.5'>
          {WALLETS.map((wallet) => (
            <WalletRow key={wallet.id} wallet={wallet} onPick={onAsk} />
          ))}
        </div>
      );
    case 'asking':
      return (
        <div className='flex flex-col items-center gap-4 py-3'>
          <div className='relative flex items-center justify-center'>
            <TokenMark seed={stage.wallet.id} size='lg' />
            <span className='border-foreground/10 border-t-primary absolute -inset-2 animate-spin rounded-full border-2' />
          </div>
          <Button type='button' variant='ghost' onClick={onStartOver}>
            Cancel the request
          </Button>
        </div>
      );
    case 'refused':
      return (
        <>
          <Callout tone='danger'>
            No connection was made and nothing was shared.
          </Callout>
          <DialogFooter>
            <Button type='button' variant='outline' onClick={onStartOver}>
              Choose another wallet
            </Button>
            <Button type='button' onClick={() => onAsk(stage.wallet)}>
              Ask again
            </Button>
          </DialogFooter>
        </>
      );
    case 'connected':
      return (
        <>
          <div className='bg-foreground/[0.03] flex items-center gap-3 rounded-lg p-3'>
            <TokenMark seed={stage.wallet.id} />
            <div className='flex min-w-0 flex-1 flex-col'>
              <span className='text-[13px] font-medium'>Main account</span>
              <AddressText value={WALLET_ADDRESS} className='-ms-1' />
            </div>
          </div>
          <DialogFooter>
            <Button type='button' variant='outline' onClick={onStartOver}>
              <UnlinkIcon />
              Disconnect
            </Button>
            <Button type='button' onClick={onLeave}>
              Go to the app
            </Button>
          </DialogFooter>
        </>
      );
  }
}

export default function Crypto01() {
  const [isOpen, setIsOpen] = useState(false);
  const [stage, setStage] = useState(CHOOSING);
  const [attempts, setAttempts] = useState(0);
  const title = titleOf(stage);
  const isConnected = stage.kind === 'connected';

  const asking = useWork(CONNECT_MS, () => {
    if (stage.kind === 'asking') {
      setStage(stageAfter(stage.wallet, attempts));
    }
  });

  function ask(wallet: Wallet) {
    setAttempts(attempts + 1);
    setStage({ kind: 'asking', wallet });
    asking.start();
  }

  function startOver() {
    asking.stop();
    setAttempts(0);
    setStage(CHOOSING);
  }

  function changeOpen(next: boolean) {
    setIsOpen(next);
    const shouldReset = !next && !isConnected;
    if (shouldReset) {
      startOver();
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={changeOpen}>
      <DialogTrigger render={<Button variant='outline' size='lg' />}>
        {isConnected && (
          <>
            <span
              aria-hidden='true'
              className='bg-success size-2 rounded-full'
            />
            <span className='font-mono'>{shortAddressOf(WALLET_ADDRESS)}</span>
          </>
        )}
        {!isConnected && (
          <>
            <WalletIcon />
            Connect wallet
          </>
        )}
      </DialogTrigger>
      <DialogContent className='max-w-sm'>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{TEXT[stage.kind]}</DialogDescription>
        </DialogHeader>
        <StageBody
          stage={stage}
          onAsk={ask}
          onStartOver={startOver}
          onLeave={() => setIsOpen(false)}
        />
        <LiveRegion message={title} />
      </DialogContent>
    </Dialog>
  );
}
