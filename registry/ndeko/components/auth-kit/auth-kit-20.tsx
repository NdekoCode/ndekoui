'use client';

import { useId, useState } from 'react';

import { BoxIcon, ClockIcon, HistoryIcon } from '@/registry/ndeko/lib/icons';
import { AuthHead, SubmitButton } from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { Field } from '@/registry/ndeko/ui/field';
import { InlineSheet } from '@/registry/ndeko/ui/inline-sheet';
import { Label } from '@/registry/ndeko/ui/label';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import { StatusOrb } from '@/registry/ndeko/ui/status-orb';
import { Textarea } from '@/registry/ndeko/ui/textarea';

import { AccountChip } from './_parts/account-chip';
import { PasswordField } from './_parts/password-field';
import { PreviewNote } from './_parts/preview-note';
import { useAfter } from './_parts/timing';

const WORK_MS = 1000;

const FIRST_DRAFT =
  'The clinic moves to Mountain Road in March. Patients keep their file number, and the night line stays open during the move.';

const STAGE =
  'bg-background hairline-ring ring-border relative flex min-h-[34rem] w-full min-w-0 max-w-4xl flex-col overflow-hidden rounded-xl';

const MESSAGES = {
  expired: 'Your session expired. Sign in to continue.',
  working: 'Signing in',
  restored: 'Signed in again. Your draft is still here.',
};

type Session = keyof typeof MESSAGES;

function stayOpen() {}

export default function AuthKit20() {
  const draftId = useId();
  const [session, setSession] = useState<Session>('expired');
  const [draft, setDraft] = useState(FIRST_DRAFT);
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const isWorking = session === 'working';
  const isRestored = session === 'restored';
  const isLocked = !isRestored;

  useAfter(isWorking, WORK_MS, () => setSession('restored'));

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
    setError(null);
    setSession('working');
  }

  function expire() {
    setPassword('');
    setRound(round + 1);
    setSession('expired');
  }

  return (
    <div className={STAGE}>
      <header className='border-border flex h-14 shrink-0 items-center justify-between gap-3 border-b px-4'>
        <span className='flex items-center gap-2 text-sm font-semibold'>
          <BoxIcon className='size-4' />
          Halden
        </span>
        <Button
          type='button'
          variant='outline'
          disabled={isLocked}
          onClick={expire}
        >
          <ClockIcon />
          Expire again
        </Button>
      </header>
      <div
        inert={isLocked}
        className='mx-auto flex w-full max-w-xl flex-1 flex-col gap-4 p-4 sm:py-8'
      >
        <h2 className='text-lg font-semibold'>Note to patients</h2>
        <Field className='gap-0'>
          <Label htmlFor={draftId} className='mb-1.5'>
            Draft
          </Label>
          <Textarea
            id={draftId}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            className='min-h-40'
          />
        </Field>
        {isRestored && (
          <p className='text-muted-foreground flex items-center gap-2 text-[13px] transition-opacity duration-200 starting:opacity-0'>
            <HistoryIcon className='size-4 shrink-0' />
            Everything you typed before the session ended is still here.
          </p>
        )}
      </div>
      <InlineSheet
        side='center'
        isOpen={isLocked}
        onClose={stayOpen}
        label='Your session expired'
        closeLabel='Sign in to continue'
        closer='none'
        panelClassName='max-w-sm'
      >
        <div className='flex flex-col gap-5 p-6'>
          <AuthHead
            mark={<StatusOrb tone='warning' glyph={<ClockIcon />} />}
            title='Your session expired'
          >
            You were away for a while. Sign in and carry on where you stopped.
          </AuthHead>
          <AccountChip
            name='Dr. Lena Okafor'
            email='lena.okafor@halden.example'
          />
          <form noValidate onSubmit={submit} className='flex flex-col gap-4'>
            <PasswordField
              key={round}
              label='Password'
              value={password}
              error={error}
              autoComplete='current-password'
              readOnly={isWorking}
              autoFocus={round > 0}
              onValueChange={changePassword}
            />
            <SubmitButton
              label='Sign back in'
              workingLabel='Signing in'
              isWorking={isWorking}
            />
          </form>
          <PreviewNote text='This preview accepts any password.' />
        </div>
      </InlineSheet>
      <LiveRegion message={MESSAGES[session]} />
    </div>
  );
}
