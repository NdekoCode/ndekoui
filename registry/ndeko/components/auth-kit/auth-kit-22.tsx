'use client';

import { useState } from 'react';

import {
  EyeIcon,
  EyeOffIcon,
  FingerprintIcon,
  KeyIcon,
  ShieldCheckIcon,
} from '@/registry/ndeko/lib/icons';
import {
  AuthDivider,
  clockOf,
  SubmitButton,
  useCountdown,
} from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { Fold, Swap } from '@/registry/ndeko/ui/chat-motion';
import { CopyButton } from '@/registry/ndeko/ui/copy-button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/registry/ndeko/ui/dialog';

import { PasswordField } from './_parts/password-field';
import { PreviewNote } from './_parts/preview-note';
import { StepAction } from './_parts/step-action';
import { useAfter } from './_parts/timing';

const WORK_MS = 900;

const TRUST_SECONDS = 120;

const PREVIEW_PASSWORD = 'Harbour-lane-42';

const ACCESS_KEY = 'hld_key_7Qm2Xv9Rt4Wb8Nz3';

const HIDDEN_KEY = 'hld_key_················';

const PANEL =
  'bg-card hairline-ring ring-border w-full min-w-0 max-w-xl overflow-hidden rounded-xl text-[13px]';

type Proof = 'password' | 'passkey';

function keyViewOf(isRevealed: boolean) {
  if (isRevealed) {
    return { text: ACCESS_KEY, action: 'Hide', glyph: <EyeOffIcon /> };
  }
  return { text: HIDDEN_KEY, action: 'Reveal', glyph: <EyeIcon /> };
}

export default function AuthKit22() {
  const [isOpen, setIsOpen] = useState(false);
  const [wantsKey, setWantsKey] = useState(false);
  const [proof, setProof] = useState<Proof | null>(null);
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [seconds, setSeconds] = useCountdown();
  const isTrusted = seconds > 0;
  const isRevealed = isTrusted && wantsKey;
  const isChecking = proof !== null;
  const keyView = keyViewOf(isRevealed);

  useAfter(isChecking, WORK_MS, () => {
    setProof(null);
    const isRight = proof === 'passkey' || password === PREVIEW_PASSWORD;
    if (!isRight) {
      setError('That password is not right');
      return;
    }
    setError(null);
    setSeconds(TRUST_SECONDS);
    setWantsKey(true);
    setIsOpen(false);
  });

  function toggleKey() {
    if (isTrusted) {
      setWantsKey(!wantsKey);
      return;
    }
    setPassword('');
    setError(null);
    setIsOpen(true);
  }

  function changeOpen(next: boolean) {
    if (!next) {
      setProof(null);
    }
    setIsOpen(next);
  }

  function changePassword(text: string) {
    setPassword(text);
    setError(null);
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (password === '') {
      setError('Enter your password');
      return;
    }
    setProof('password');
  }

  return (
    <section className={PANEL}>
      <header className='border-border flex flex-col gap-0.5 border-b px-4 py-3 sm:px-5'>
        <h2 className='text-sm font-semibold'>Access key</h2>
        <p className='text-muted-foreground text-pretty'>
          Anyone who has it can read your workspace.
        </p>
      </header>
      <div className='flex flex-wrap items-center gap-3 px-4 py-4 sm:px-5'>
        <KeyIcon className='text-muted-foreground size-4 shrink-0' />
        <code className='min-w-0 flex-1 basis-48 font-mono text-xs break-all'>
          {keyView.text}
        </code>
        {isRevealed && (
          <CopyButton text={ACCESS_KEY} label='Copy the access key' />
        )}
        <Button type='button' variant='outline' onClick={toggleKey}>
          <Swap swapKey={String(isRevealed)}>{keyView.glyph}</Swap>
          {keyView.action}
        </Button>
      </div>
      <Fold open={isTrusted}>
        <p className='bg-foreground/[0.025] text-muted-foreground flex items-center gap-2 px-4 py-3 text-xs sm:px-5'>
          <ShieldCheckIcon className='text-success-foreground size-4 shrink-0' />
          <span>
            You confirmed it is you. We ask again in{' '}
            <span className='text-foreground tabular-nums'>
              {clockOf(seconds)}
            </span>
          </span>
        </p>
      </Fold>
      <Dialog open={isOpen} onOpenChange={(next) => changeOpen(next)}>
        <DialogContent className='max-w-sm'>
          <DialogHeader>
            <DialogTitle>Confirm it is you</DialogTitle>
            <DialogDescription>
              The access key opens your workspace, so we check before showing
              it.
            </DialogDescription>
          </DialogHeader>
          <div className='flex flex-col gap-4'>
            <form noValidate onSubmit={submit} className='flex flex-col gap-4'>
              <PasswordField
                label='Password'
                value={password}
                error={error}
                autoComplete='current-password'
                readOnly={isChecking}
                onValueChange={changePassword}
              />
              <SubmitButton
                label='Confirm and reveal'
                workingLabel='Checking'
                isWorking={isChecking}
              />
            </form>
            <AuthDivider label='or' />
            <StepAction
              disabled={isChecking}
              onAction={() => setProof('passkey')}
            >
              <FingerprintIcon />
              Use a passkey
            </StepAction>
            <PreviewNote
              text='The password this preview accepts is'
              secret={PREVIEW_PASSWORD}
            />
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
