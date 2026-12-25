'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import {
  ChevronRightIcon,
  FileTextIcon,
  KeyIcon,
  MessageSquareTextIcon,
  SmartphoneIcon,
} from '@/registry/ndeko/lib/icons';
import { FOCUS_RING } from '@/registry/ndeko/lib/recipes';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  AuthCard,
  AuthHead,
  AuthMark,
  ErrorPresence,
  StepSwap,
  SubmitButton,
} from '@/registry/ndeko/ui/auth-card';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';
import { Spinner } from '@/registry/ndeko/ui/spinner';

import { CodeCheckField, useCodeCheck } from './_parts/code-check';
import { DoneStep } from './_parts/done-step';
import { PreviewNote } from './_parts/preview-note';
import { ResendAction } from './_parts/resend-action';
import { StepAction } from './_parts/step-action';
import { useAfter } from './_parts/timing';

const PREVIEW_CODE = '246810';

const PREVIEW_BACKUP = '4k7m-x2pd';

const KEY_MS = 2600;

const CHOICE =
  'hover:bg-foreground/5 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-start transition-colors duration-150';

const CHOICE_TILE =
  'bg-foreground/[0.05] text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-md [&>svg]:size-4';

const WAYS = {
  app: {
    icon: SmartphoneIcon,
    name: 'Authenticator app',
    detail: 'The code your app shows now',
    title: 'Enter the code from your app',
    lead: 'Open your authenticator app and look for Halden.',
  },
  text: {
    icon: MessageSquareTextIcon,
    name: 'Text message',
    detail: 'To the phone ending in 48',
    title: 'Enter the code we texted',
    lead: 'It went to the phone number ending in 48.',
  },
  'security-key': {
    icon: KeyIcon,
    name: 'Security key',
    detail: 'Plug it in and touch it',
    title: 'Touch your security key',
    lead: 'Plug it in, then touch it when it blinks.',
  },
  backup: {
    icon: FileTextIcon,
    name: 'Backup code',
    detail: 'One of the ten you saved',
    title: 'Enter a backup code',
    lead: 'It works once, then cross it off your list.',
  },
};

type Way = keyof typeof WAYS;

type Step = Way | 'choosing' | 'done';

const WAY_IDS: Way[] = ['app', 'text', 'security-key', 'backup'];

function plainCodeOf(text: string) {
  const kept = text.replace(/[^a-z0-9]/gi, '');
  return kept.toLowerCase();
}

function backupProblemOf(text: string) {
  const typed = plainCodeOf(text);
  if (typed === '') {
    return 'Enter one of your backup codes';
  }
  if (typed !== plainCodeOf(PREVIEW_BACKUP)) {
    return 'That backup code is unknown or already used';
  }
  return null;
}

type ChoiceRowProps = {
  way: Way;
  onPick: (way: Way) => void;
};

function ChoiceRow({ way, onPick }: ChoiceRowProps) {
  const { icon: WayIcon, name, detail } = WAYS[way];

  return (
    <li>
      <button
        type='button'
        className={cn(CHOICE, FOCUS_RING)}
        onClick={() => onPick(way)}
      >
        <span aria-hidden='true' className={CHOICE_TILE}>
          <WayIcon />
        </span>
        <span className='flex min-w-0 flex-1 flex-col'>
          <span className='text-[13px] font-medium'>{name}</span>
          <span className='text-muted-foreground text-xs'>{detail}</span>
        </span>
        <ChevronRightIcon className='text-muted-foreground size-4 shrink-0' />
      </button>
    </li>
  );
}

function WayHead({ way }: { way: Way }) {
  const { icon: WayIcon, title, lead } = WAYS[way];

  return (
    <AuthHead
      mark={
        <AuthMark>
          <WayIcon />
        </AuthMark>
      }
      title={title}
    >
      {lead}
    </AuthHead>
  );
}

export default function AuthKit15() {
  const [step, setStep] = useState<Step>('app');
  const [hasMoved, setHasMoved] = useState(false);
  const [backup, setBackup] = useState('');
  const [backupError, setBackupError] = useState<string | null>(null);
  const check = useCodeCheck(PREVIEW_CODE, () => setStep('done'));

  useAfter(step === 'security-key', KEY_MS, () => setStep('done'));

  function pick(way: Way) {
    check.reset();
    setBackup('');
    setBackupError(null);
    setHasMoved(true);
    setStep(way);
  }

  function choose() {
    setStep('choosing');
  }

  function startOver() {
    check.reset();
    setStep('app');
  }

  function submitCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    check.submit();
  }

  function changeBackup(text: string) {
    setBackup(text);
    setBackupError(null);
  }

  function submitBackup(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = backupProblemOf(backup);
    setBackupError(problem);
    if (problem === null) {
      setStep('done');
    }
  }

  function resend() {
    check.reset();
    toast.success('Another text would be on its way');
  }

  return (
    <AuthCard>
      <StepSwap stepKey={step}>
        {(step === 'app' || step === 'text') && (
          <>
            <WayHead way={step} />
            <form
              noValidate
              onSubmit={submitCode}
              className='flex flex-col gap-4'
            >
              <CodeCheckField
                check={check}
                label='Six digit code'
                autoFocus={hasMoved}
              />
              <SubmitButton
                label='Continue'
                workingLabel='Checking'
                isWorking={check.isChecking}
              />
              {step === 'text' && (
                <ResendAction label='Text me again' onResend={resend} />
              )}
              <StepAction isQuiet onAction={choose}>
                Try another way
              </StepAction>
            </form>
            <PreviewNote
              text='The code this preview accepts is'
              secret={PREVIEW_CODE}
            />
          </>
        )}
        {step === 'security-key' && (
          <>
            <WayHead way='security-key' />
            <p
              role='status'
              className='text-muted-foreground flex items-center justify-center gap-2 text-[13px]'
            >
              <Spinner label='Waiting' />
              Waiting for your key
            </p>
            <StepAction isQuiet onAction={choose}>
              Try another way
            </StepAction>
          </>
        )}
        {step === 'backup' && (
          <>
            <WayHead way='backup' />
            <form
              noValidate
              onSubmit={submitBackup}
              className='flex flex-col gap-4'
            >
              <Field invalid={backupError !== null} className='gap-0'>
                <FieldLabel className='mb-1.5'>Backup code</FieldLabel>
                <Input
                  value={backup}
                  onValueChange={changeBackup}
                  autoComplete='one-time-code'
                  autoCapitalize='none'
                  spellCheck={false}
                  placeholder='xxxx-xxxx'
                  className='font-mono'
                />
                <ErrorPresence error={backupError} />
              </Field>
              <SubmitButton
                label='Use this code'
                workingLabel='Checking'
                isWorking={false}
              />
              <StepAction isQuiet onAction={choose}>
                Try another way
              </StepAction>
            </form>
            <PreviewNote
              text='The backup code this preview accepts is'
              secret={PREVIEW_BACKUP}
            />
          </>
        )}
        {step === 'choosing' && (
          <>
            <AuthHead title='Choose another way'>
              Any one of these finishes the sign in.
            </AuthHead>
            <ul className='-mx-3 flex flex-col gap-0.5'>
              {WAY_IDS.map((way) => (
                <ChoiceRow key={way} way={way} onPick={pick} />
              ))}
            </ul>
          </>
        )}
        {step === 'done' && (
          <DoneStep
            title='You are in'
            action='Run the check again'
            onAction={startOver}
          >
            Both steps passed. We will not ask again on this device for thirty
            days.
          </DoneStep>
        )}
      </StepSwap>
    </AuthCard>
  );
}
