'use client';

import { useState } from 'react';

import { ClockIcon, MailIcon, MailOpenIcon } from '@/registry/ndeko/lib/icons';
import { FOCUS_RING } from '@/registry/ndeko/lib/recipes';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  AuthCard,
  AuthHead,
  clockOf,
  StepSwap,
  useCountdown,
} from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { StatusOrb } from '@/registry/ndeko/ui/status-orb';

import { DoneStep } from './_parts/done-step';
import { StepAction } from './_parts/step-action';

const LINK_SECONDS = 90;

const EMAIL = 'amara.diallo@halden.example';

const MESSAGE =
  'bg-foreground/[0.03] hover:bg-foreground/[0.06] flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-start transition-colors duration-150';

type LinkState = 'waiting' | 'opened' | 'expired';

function shownStateOf(state: LinkState, seconds: number) {
  const hasRunOut = state === 'waiting' && seconds === 0;
  if (hasRunOut) {
    return 'expired';
  }
  return state;
}

export default function AuthKit05() {
  const [state, setState] = useState<LinkState>('waiting');
  const [seconds, setSeconds] = useCountdown(LINK_SECONDS);
  const shownState = shownStateOf(state, seconds);

  function sendLink() {
    setSeconds(LINK_SECONDS);
    setState('waiting');
  }

  return (
    <AuthCard>
      <StepSwap stepKey={shownState}>
        {shownState === 'waiting' && (
          <>
            <AuthHead
              mark={<StatusOrb tone='info' glyph={<MailIcon />} />}
              title='Open the link we sent'
            >
              It went to{' '}
              <span className='text-foreground [overflow-wrap:anywhere]'>
                {EMAIL}
              </span>
              . Keep this page open, it signs you in by itself.
            </AuthHead>
            <div className='flex flex-col gap-2'>
              <button
                type='button'
                className={cn(MESSAGE, FOCUS_RING)}
                onClick={() => setState('opened')}
              >
                <span
                  aria-hidden='true'
                  className='bg-primary size-2 shrink-0 rounded-full'
                />
                <span className='flex min-w-0 flex-1 flex-col'>
                  <span className='truncate text-[13px] font-medium'>
                    Sign in to Halden
                  </span>
                  <span className='text-muted-foreground truncate text-xs'>
                    Preview inbox, open this message
                  </span>
                </span>
                <MailOpenIcon className='text-muted-foreground size-4 shrink-0' />
              </button>
              <p className='text-muted-foreground flex items-center justify-center gap-1.5 pt-1 text-xs'>
                <ClockIcon className='size-3.5' />
                <span>
                  The link works for{' '}
                  <span className='text-foreground tabular-nums'>
                    {clockOf(seconds)}
                  </span>
                </span>
              </p>
            </div>
            <StepAction isQuiet onAction={() => setState('expired')}>
              See the expired link
            </StepAction>
          </>
        )}
        {shownState === 'opened' && (
          <DoneStep
            title='Link opened, you are in'
            action='Send another link'
            onAction={sendLink}
          >
            This page noticed it. The link cannot be used twice.
          </DoneStep>
        )}
        {shownState === 'expired' && (
          <>
            <div role='status'>
              <AuthHead
                mark={<StatusOrb tone='warning' />}
                title='That link has expired'
              >
                Links stop working after a short while, so an old email cannot
                open your account.
              </AuthHead>
            </div>
            <Button
              type='button'
              size='lg'
              className='w-full'
              onClick={sendLink}
            >
              Send a new link
            </Button>
          </>
        )}
      </StepSwap>
    </AuthCard>
  );
}
