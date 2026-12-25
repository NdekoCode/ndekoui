'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { CircleCheckIcon, MailIcon, XIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  ErrorPresence,
  clockOf,
  useCountdown,
} from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { Field } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';

import { ENTER, emailProblemOf } from './_parts/account-kit';

const RESEND_SECONDS = 30;

const FIRST_EMAIL = 'ines@fernhollow.example';

const BANNER =
  'hairline-ring w-full min-w-0 max-w-2xl rounded-xl p-3 text-[13px] transition-colors duration-200 sm:ps-4';

const LAYOUT = 'flex flex-wrap items-center gap-x-4 gap-y-3';

type Phase = 'waiting' | 'editing' | 'verified' | 'closed';

const TONE: Record<Phase, string> = {
  waiting: 'bg-primary/[0.06] ring-primary/20',
  editing: 'bg-primary/[0.06] ring-primary/20',
  verified: 'bg-success/10 ring-success/20',
  closed: 'bg-foreground/[0.03] ring-border',
};

function resendLabelOf(seconds: number) {
  if (seconds === 0) {
    return 'Send again';
  }
  return `Send again in ${clockOf(seconds)}`;
}

type EmailFormProps = {
  email: string;
  onSave: (email: string) => void;
  onCancel: () => void;
};

function EmailForm({ email, onSave, onCancel }: EmailFormProps) {
  const [draft, setDraft] = useState(email);
  const [error, setError] = useState<string | null>(null);

  function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = emailProblemOf(draft);
    setError(problem);
    if (problem) {
      return;
    }
    const trimmed = draft.trim();
    onSave(trimmed.toLowerCase());
  }

  function changeDraft(value: string) {
    setDraft(value);
    setError(null);
  }

  function cancelOnEscape(event: React.KeyboardEvent) {
    if (event.key === 'Escape') {
      onCancel();
    }
  }

  return (
    <form
      noValidate
      onSubmit={save}
      className={cn('flex flex-wrap items-start gap-2', ENTER)}
    >
      <Field invalid={error !== null} className='min-w-0 flex-1 basis-60 gap-0'>
        <Input
          autoFocus
          type='email'
          aria-label='New email'
          autoComplete='email'
          value={draft}
          onValueChange={changeDraft}
          onKeyDown={cancelOnEscape}
        />
        <ErrorPresence error={error} />
      </Field>
      <Button type='submit'>Send the link</Button>
      <Button type='button' variant='ghost' onClick={onCancel}>
        Cancel
      </Button>
    </form>
  );
}

export default function AuthKit44() {
  const [phase, setPhase] = useState<Phase>('waiting');
  const [email, setEmail] = useState(FIRST_EMAIL);
  const [seconds, setSeconds] = useCountdown();

  function sendAgain() {
    setSeconds(RESEND_SECONDS);
    toast.success('A new link is on its way');
  }

  function saveEmail(nextEmail: string) {
    setEmail(nextEmail);
    setSeconds(RESEND_SECONDS);
    setPhase('waiting');
  }

  return (
    <section
      aria-label='Email verification'
      aria-live='polite'
      className={cn(BANNER, TONE[phase])}
    >
      {phase === 'waiting' && (
        <div className={LAYOUT}>
          <MailIcon className='text-primary-ink size-4 shrink-0' />
          <p className='min-w-0 flex-1 basis-60 text-pretty'>
            <span className='font-medium'>Verify your email. </span>
            <span className='text-muted-foreground'>
              Open the link we sent to{' '}
              <span className='text-foreground [overflow-wrap:anywhere]'>
                {email}
              </span>
            </span>
          </p>
          <div className='flex flex-wrap items-center gap-1'>
            <Button
              variant='ghost'
              size='sm'
              onClick={() => setPhase('editing')}
            >
              Change email
            </Button>
            <Button
              variant='ghost'
              size='sm'
              className='tabular-nums'
              disabled={seconds > 0}
              onClick={sendAgain}
            >
              {resendLabelOf(seconds)}
            </Button>
            <Button
              size='sm'
              className='rounded-md'
              onClick={() => setPhase('verified')}
            >
              I opened it
            </Button>
          </div>
        </div>
      )}
      {phase === 'editing' && (
        <EmailForm
          email={email}
          onSave={saveEmail}
          onCancel={() => setPhase('waiting')}
        />
      )}
      {phase === 'verified' && (
        <div className={cn(LAYOUT, ENTER)}>
          <CircleCheckIcon className='text-success-foreground size-4 shrink-0' />
          <p className='min-w-0 flex-1 basis-40 text-pretty'>
            <span className='font-medium'>Email verified. </span>
            <span className='text-muted-foreground'>
              You can now invite people and publish.
            </span>
          </p>
          <Button
            variant='ghost'
            size='icon-sm'
            aria-label='Close'
            onClick={() => setPhase('closed')}
          >
            <XIcon className='size-4' />
          </Button>
        </div>
      )}
      {phase === 'closed' && (
        <div className={cn(LAYOUT, ENTER)}>
          <p className='text-muted-foreground min-w-0 flex-1 text-pretty'>
            The banner is gone for good once the email is verified.
          </p>
          <Button variant='ghost' size='sm' onClick={() => setPhase('waiting')}>
            Show it again
          </Button>
        </div>
      )}
    </section>
  );
}
