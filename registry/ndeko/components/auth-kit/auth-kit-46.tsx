'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { useTimeouts } from '@/registry/ndeko/hooks/use-timeouts';
import {
  CheckIcon,
  ClockIcon,
  SendIcon,
  XIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  AuthCard,
  ErrorPresence,
  StepSwap,
} from '@/registry/ndeko/ui/auth-card';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import { CompanyMark } from '@/registry/ndeko/ui/company-mark';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { MorphButton, type MorphState } from '@/registry/ndeko/ui/morph-button';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';
import { Textarea } from '@/registry/ndeko/ui/textarea';

import { ENTER } from './_parts/account-kit';

const SEND_MS = 1000;

const MIN_REASON = 10;

const MARK =
  'flex size-6 shrink-0 items-center justify-center rounded-full [&>svg]:size-3.5';

type Access = 'viewer' | 'editor';

const ACCESS_SEGMENTS: Segment<Access>[] = [
  { value: 'viewer', label: 'View and comment' },
  { value: 'editor', label: 'Edit' },
];

const ACCESS_TEXT: Record<Access, string> = {
  viewer: 'view and comment',
  editor: 'edit',
};

const SEND_LABELS: Record<MorphState, string> = {
  idle: 'Ask for access',
  busy: 'Sending',
  done: 'Sent',
};

type Step = 'form' | 'sent' | 'approved' | 'declined';

type StepWords = {
  title: string;
  line: string;
};

const STEP_WORDS: Record<Step, StepWords> = {
  form: {
    title: 'Tarn & Ash is private',
    line: 'You are signed in as ines@fernhollow.example. Ask an owner to let you in.',
  },
  sent: {
    title: 'Oskar has your request',
    line: 'You get an email as soon as there is an answer.',
  },
  approved: {
    title: 'You can come in',
    line: 'Oskar approved your request. The workspace is in your switcher.',
  },
  declined: {
    title: 'Not this time',
    line: 'Oskar answered: this one closes on Friday, ask me for the next.',
  },
};

type AnswerStep = Exclude<Step, 'form'>;

type AnswerLook = {
  title: string;
  tone: string;
  glyph: React.ReactNode;
};

const ANSWER_LOOK: Record<AnswerStep, AnswerLook> = {
  sent: {
    title: 'Waiting for Oskar Vell',
    tone: 'bg-foreground/[0.06] text-muted-foreground',
    glyph: <ClockIcon />,
  },
  approved: {
    title: 'Approved by Oskar Vell',
    tone: 'bg-success/15 text-success-foreground',
    glyph: <CheckIcon />,
  },
  declined: {
    title: 'Declined by Oskar Vell',
    tone: 'bg-destructive/10 text-destructive-ink',
    glyph: <XIcon />,
  },
};

function reasonProblemOf(reason: string) {
  const { length } = [...reason.trim()];
  if (length === 0) {
    return 'Say why you need it, Oskar decides on that';
  }
  if (length < MIN_REASON) {
    return 'A few more words help Oskar decide';
  }
  return null;
}

function morphOf(isSending: boolean): MorphState {
  if (isSending) {
    return 'busy';
  }
  return 'idle';
}

type ProgressionProps = {
  step: AnswerStep;
  access: Access;
  reason: string;
};

function Progression({ step, access, reason }: ProgressionProps) {
  const { title, tone, glyph } = ANSWER_LOOK[step];

  return (
    <ol className='bg-foreground/[0.03] flex flex-col gap-4 rounded-lg p-3 text-[13px]'>
      <li className='flex items-start gap-3'>
        <span className={cn(MARK, 'bg-primary/10 text-primary-ink')}>
          <SendIcon />
        </span>
        <div className='flex min-w-0 flex-1 flex-col gap-0.5 pt-0.5'>
          <span className='font-medium'>
            You asked to {ACCESS_TEXT[access]}
          </span>
          <q className='text-muted-foreground line-clamp-3 text-xs text-pretty'>
            {reason}
          </q>
        </div>
      </li>
      <li className='flex items-start gap-3'>
        <span className={cn(MARK, tone)}>{glyph}</span>
        <span className='pt-0.5 font-medium'>{title}</span>
      </li>
    </ol>
  );
}

type AnswerActionsProps = {
  step: AnswerStep;
  onStep: (step: Step) => void;
  onAskAgain: () => void;
};

function AnswerActions({ step, onStep, onAskAgain }: AnswerActionsProps) {
  if (step === 'approved') {
    return (
      <Button size='lg' onClick={() => toast('Tarn & Ash would open here')}>
        Open Tarn & Ash
      </Button>
    );
  }
  if (step === 'declined') {
    return (
      <Button variant='outline' size='lg' onClick={onAskAgain}>
        Ask again
      </Button>
    );
  }
  return (
    <div className='flex flex-col gap-2'>
      <Button variant='outline' size='lg' onClick={() => onStep('form')}>
        Take the request back
      </Button>
      <div className='text-muted-foreground flex flex-wrap items-center justify-center gap-1 text-xs'>
        Answer as Oskar
        <Button variant='ghost' size='sm' onClick={() => onStep('approved')}>
          Approve
        </Button>
        <Button variant='ghost' size='sm' onClick={() => onStep('declined')}>
          Decline
        </Button>
      </div>
    </div>
  );
}

function OwnerFooter() {
  return (
    <span className='flex items-center justify-center gap-2'>
      <Avatar seed='Oskar Vell' className='size-5' />
      Oskar Vell owns this workspace
    </span>
  );
}

export default function AuthKit46() {
  const [step, setStep] = useState<Step>('form');
  const [isSending, setIsSending] = useState(false);
  const [access, setAccess] = useState<Access>('viewer');
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const { schedule } = useTimeouts();
  const { title, line } = STEP_WORDS[step];
  const hasError = error !== null;

  function send() {
    const problem = reasonProblemOf(reason);
    setError(problem);
    if (problem) {
      return;
    }
    setIsSending(true);
    schedule(() => {
      setIsSending(false);
      setStep('sent');
    }, SEND_MS);
  }

  function changeReason(event: React.ChangeEvent<HTMLTextAreaElement>) {
    setReason(event.target.value);
    setError(null);
  }

  function askAgain() {
    setReason('');
    setStep('form');
  }

  return (
    <AuthCard footer={<OwnerFooter />}>
      <CompanyMark seed='Tarn & Ash' className='size-11 rounded-xl' />
      <StepSwap stepKey={step}>
        <div role='status' className={cn('flex flex-col gap-1.5', ENTER)}>
          <h2 className='text-lg font-semibold text-balance'>{title}</h2>
          <p className='text-muted-foreground text-[13px] text-pretty'>
            {line}
          </p>
        </div>
        {step === 'form' && (
          <>
            <div className='flex flex-col gap-1.5 text-[13px]'>
              <span className='font-medium'>What you need to do</span>
              <Segments
                value={access}
                segments={ACCESS_SEGMENTS}
                label='What you need to do'
                onValueChange={setAccess}
              />
            </div>
            <Field invalid={hasError} className='gap-0'>
              <FieldLabel className='mb-1.5'>Why</FieldLabel>
              <Textarea
                aria-label='Why'
                aria-invalid={hasError}
                placeholder='I am drawing the covers of the spring list'
                className='min-h-20'
                value={reason}
                onChange={changeReason}
              />
              <ErrorPresence error={error} />
            </Field>
            <MorphButton
              state={morphOf(isSending)}
              labels={SEND_LABELS}
              size='lg'
              className='w-full'
              onClick={send}
            />
          </>
        )}
        {step !== 'form' && (
          <>
            <Progression step={step} access={access} reason={reason} />
            <AnswerActions step={step} onStep={setStep} onAskAgain={askAgain} />
          </>
        )}
      </StepSwap>
    </AuthCard>
  );
}
