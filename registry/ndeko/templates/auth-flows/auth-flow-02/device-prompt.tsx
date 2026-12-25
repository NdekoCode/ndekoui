'use client';

import { useState } from 'react';

import { FaceIdIcon, LoaderCircleIcon } from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import { Swap } from '@/registry/ndeko/ui/chat-motion';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/registry/ndeko/ui/dialog';

import { PRODUCT_NAME, PROMPT_MS } from './data';
import { useDelay } from './parts';
import type { Session } from './session';

function titleOf(isSigningIn: boolean) {
  if (isSigningIn) {
    return `Sign in to ${PRODUCT_NAME}?`;
  }
  return `Save a passkey for ${PRODUCT_NAME}?`;
}

function lineOf(isChecking: boolean) {
  if (isChecking) {
    return 'Checking that it is you';
  }
  return 'Your device asks for your face, fingerprint or screen lock.';
}

type DevicePromptProps = {
  session: Session;
};

export function DevicePrompt({ session }: DevicePromptProps) {
  const [isChecking, setIsChecking] = useState(false);
  const isSigningIn = session.step === 'start';

  useDelay(isChecking, PROMPT_MS, () => {
    setIsChecking(false);
    session.confirmPrompt();
  });

  function cancel() {
    setIsChecking(false);
    session.cancelPrompt();
  }

  function changeOpen(isOpen: boolean) {
    if (!isOpen) {
      cancel();
    }
  }

  return (
    <Dialog open={session.isPromptOpen} onOpenChange={changeOpen}>
      <DialogContent className='max-w-xs' showCloseButton={false}>
        <span
          aria-hidden='true'
          className='keycap-3d text-primary-ink mx-auto flex size-16 items-center justify-center rounded-2xl'
        >
          <Swap swapKey={String(isChecking)}>
            {isChecking && <LoaderCircleIcon className='size-7 animate-spin' />}
            {!isChecking && <FaceIdIcon className='size-7' />}
          </Swap>
        </span>
        <DialogHeader className='items-center pr-0 text-center'>
          <DialogTitle>{titleOf(isSigningIn)}</DialogTitle>
          <DialogDescription aria-live='polite'>
            {lineOf(isChecking)}
          </DialogDescription>
        </DialogHeader>
        <div className='grid grid-cols-2 gap-2'>
          <Button variant='outline' size='lg' onClick={cancel}>
            Cancel
          </Button>
          <Button
            size='lg'
            disabled={isChecking}
            focusableWhenDisabled
            onClick={() => setIsChecking(true)}
          >
            Unlock
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
