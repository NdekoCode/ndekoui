'use client';

import { useState } from 'react';

import { ChevronRightIcon, SignatureIcon } from '@/registry/ndeko/lib/icons';
import { FOCUS_RING } from '@/registry/ndeko/lib/recipes';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  AuthCard,
  AuthHead,
  StepSwap,
  SubmitButton,
} from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { MeshTile } from '@/registry/ndeko/ui/mesh-tile';
import { QrCode } from '@/registry/ndeko/ui/qr-code';
import { StatusOrb } from '@/registry/ndeko/ui/status-orb';

import { DoneStep } from './_parts/done-step';
import { StepAction } from './_parts/step-action';
import { useAfter } from './_parts/timing';

const SIGN_MS = 1500;

const SHORT_ADDRESS = '7Fq2...zVb8';

const WALLET_ROW =
  'hover:bg-foreground/5 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-start transition-colors duration-150';

const MESSAGE =
  'bg-foreground/[0.03] rounded-lg p-4 font-mono text-xs leading-5 break-words whitespace-pre-line';

const MESSAGE_TEXT = [
  'halden.example asks you to sign in',
  '',
  'Account 7Fq2wL9xKd3TzVb8',
  'Request 4d1e-9a70',
  '',
  'This moves no money and costs nothing.',
].join('\n');

type Wallet = {
  name: string;
  detail: string;
  isOnPhone: boolean;
};

const WALLETS: Wallet[] = [
  { name: 'Marrowgate', detail: 'Found in this browser', isOnPhone: false },
  { name: 'Kestrel Vault', detail: 'On your phone', isOnPhone: true },
  { name: 'Palisade Key', detail: 'On a hardware key', isOnPhone: false },
];

type Step = 'wallets' | 'connect' | 'sign' | 'refused' | 'done';

function pairingLinkOf(wallet: Wallet) {
  const slug = wallet.name.toLowerCase().replaceAll(' ', '-');
  return `wallet:${slug}?app=halden.example&session=4d1e9a70c25b`;
}

type WalletRowProps = {
  wallet: Wallet;
  onPick: (wallet: Wallet) => void;
};

function WalletRow({ wallet, onPick }: WalletRowProps) {
  return (
    <li>
      <button
        type='button'
        className={cn(WALLET_ROW, FOCUS_RING)}
        onClick={() => onPick(wallet)}
      >
        <MeshTile seed={wallet.name} />
        <span className='flex min-w-0 flex-1 flex-col'>
          <span className='truncate text-[13px] font-medium'>
            {wallet.name}
          </span>
          <span className='text-muted-foreground text-xs'>{wallet.detail}</span>
        </span>
        <ChevronRightIcon className='text-muted-foreground size-4 shrink-0' />
      </button>
    </li>
  );
}

export default function AuthKit23() {
  const [step, setStep] = useState<Step>('wallets');
  const [wallet, setWallet] = useState(WALLETS[0]);
  const [isSigning, setIsSigning] = useState(false);

  useAfter(isSigning, SIGN_MS, () => {
    setIsSigning(false);
    setStep('done');
  });

  function pick(picked: Wallet) {
    setWallet(picked);
    if (picked.isOnPhone) {
      setStep('connect');
      return;
    }
    setStep('sign');
  }

  function openWallets() {
    setStep('wallets');
  }

  function sign(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSigning(true);
  }

  return (
    <AuthCard>
      <StepSwap stepKey={step}>
        {step === 'wallets' && (
          <>
            <AuthHead title='Sign in with a wallet'>
              Your wallet proves who you are. Halden never sees its keys.
            </AuthHead>
            <ul className='-mx-3 flex flex-col gap-0.5'>
              {WALLETS.map((option) => (
                <WalletRow key={option.name} wallet={option} onPick={pick} />
              ))}
            </ul>
            <p className='text-muted-foreground text-center text-xs'>
              The wallets in this preview are made up.
            </p>
          </>
        )}
        {step === 'connect' && (
          <>
            <AuthHead title={`Scan with ${wallet.name}`}>
              Open the wallet on your phone and point its camera here.
            </AuthHead>
            <QrCode
              value={pairingLinkOf(wallet)}
              label={`QR code that connects ${wallet.name} to Halden`}
              className='hairline-ring ring-border size-52 self-center'
            />
            <div className='flex flex-col gap-2'>
              <Button
                type='button'
                size='lg'
                className='w-full'
                onClick={() => setStep('sign')}
              >
                Continue as if scanned
              </Button>
              <StepAction isQuiet onAction={openWallets}>
                Choose another wallet
              </StepAction>
            </div>
          </>
        )}
        {step === 'sign' && (
          <>
            <AuthHead
              mark={<MeshTile seed={wallet.name} size='lg' />}
              title='Sign the message'
            >
              Connected as{' '}
              <span className='text-foreground font-mono'>{SHORT_ADDRESS}</span>
            </AuthHead>
            <div className='flex flex-col gap-2'>
              <h3 className='text-muted-foreground flex items-center gap-1.5 text-xs font-medium'>
                <SignatureIcon className='size-3.5' />
                What your wallet will show
              </h3>
              <p className={MESSAGE}>{MESSAGE_TEXT}</p>
            </div>
            <form onSubmit={sign} className='flex flex-col gap-2'>
              <SubmitButton
                label='Sign and continue'
                workingLabel={`Waiting for ${wallet.name}`}
                isWorking={isSigning}
              />
              <StepAction
                isQuiet
                disabled={isSigning}
                onAction={() => setStep('refused')}
              >
                Refuse
              </StepAction>
            </form>
          </>
        )}
        {step === 'refused' && (
          <>
            <div role='status'>
              <AuthHead
                mark={<StatusOrb tone='error' />}
                title='The message was not signed'
              >
                Without a signature we cannot tell that the wallet is yours.
              </AuthHead>
            </div>
            <div className='flex flex-col gap-2'>
              <Button
                type='button'
                size='lg'
                className='w-full'
                onClick={() => setStep('sign')}
              >
                Read the message again
              </Button>
              <StepAction isQuiet onAction={openWallets}>
                Choose another wallet
              </StepAction>
            </div>
          </>
        )}
        {step === 'done' && (
          <DoneStep
            title='Wallet confirmed'
            action='Disconnect'
            onAction={openWallets}
          >
            Signed in as{' '}
            <span className='text-foreground font-mono'>{SHORT_ADDRESS}</span>
          </DoneStep>
        )}
      </StepSwap>
    </AuthCard>
  );
}
