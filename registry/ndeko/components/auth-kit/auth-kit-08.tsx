'use client';

import { useState } from 'react';

import {
  ChevronRightIcon,
  UserRoundPlusIcon,
  XIcon,
} from '@/registry/ndeko/lib/icons';
import { FOCUS_RING } from '@/registry/ndeko/lib/recipes';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  AuthCard,
  AuthHead,
  StepSwap,
  SubmitButton,
} from '@/registry/ndeko/ui/auth-card';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';

import { AccountChip } from './_parts/account-chip';
import { DoneStep } from './_parts/done-step';
import { emailProblemOf } from './_parts/email';
import { EmailField } from './_parts/email-field';
import { PasswordField } from './_parts/password-field';
import { PreviewNote } from './_parts/preview-note';
import { StepAction } from './_parts/step-action';

const PICK =
  'hover:bg-foreground/5 flex w-full min-w-0 flex-1 items-center gap-3 rounded-lg px-2 py-2 text-start transition-colors duration-150 disabled:pointer-events-none';

const ROW_ENTER =
  'flex items-center gap-1 transition-[opacity,translate] duration-200 ease-(--ease-out-strong) starting:translate-y-1 starting:opacity-0 motion-reduce:starting:translate-y-0';

type Account = {
  name: string;
  email: string;
  hasSession: boolean;
};

const FIRST_ACCOUNTS: Account[] = [
  { name: 'Nadia Osei', email: 'nadia@fernhollow.example', hasSession: true },
  {
    name: 'Nadia Osei, studio',
    email: 'nadia@tarnandash.example',
    hasSession: true,
  },
  {
    name: 'Nadia at home',
    email: 'nadia.osei@postbox.example',
    hasSession: false,
  },
];

type Step = 'list' | 'password' | 'add' | 'done';

function sessionLineOf(hasSession: boolean) {
  if (hasSession) {
    return 'Signed in';
  }
  return 'Signed out';
}

function manageLabelOf(isManaging: boolean) {
  if (isManaging) {
    return 'Done removing';
  }
  return 'Remove an account';
}

function addProblemOf(email: string, accounts: Account[]) {
  const problem = emailProblemOf(email);
  if (problem !== null) {
    return problem;
  }
  const typed = email.trim();
  const isKnown = accounts.some((account) => account.email === typed);
  if (isKnown) {
    return 'This account is already in the list';
  }
  return null;
}

function newAccountOf(typed: string): Account {
  const email = typed.trim();
  const [name] = email.split('@');
  return { name, email, hasSession: false };
}

function withSession(accounts: Account[], email: string) {
  return accounts.map((account) => {
    if (account.email === email) {
      return { ...account, hasSession: true };
    }
    return account;
  });
}

type AccountRowProps = {
  account: Account;
  isManaging: boolean;
  onPick: (account: Account) => void;
  onRemove: (email: string) => void;
};

function AccountRow({
  account,
  isManaging,
  onPick,
  onRemove,
}: AccountRowProps) {
  return (
    <li className={ROW_ENTER}>
      <button
        type='button'
        disabled={isManaging}
        className={cn(PICK, FOCUS_RING)}
        onClick={() => onPick(account)}
      >
        <Avatar seed={account.email} />
        <span className='flex min-w-0 flex-1 flex-col'>
          <span className='truncate text-[13px] font-medium'>
            {account.name}
          </span>
          <span className='text-muted-foreground truncate text-xs'>
            {account.email}
          </span>
        </span>
        <span className='text-muted-foreground shrink-0 text-xs'>
          {sessionLineOf(account.hasSession)}
        </span>
        {!isManaging && (
          <ChevronRightIcon className='text-muted-foreground size-4 shrink-0' />
        )}
      </button>
      {isManaging && (
        <Button
          type='button'
          variant='ghost'
          size='icon-sm'
          className='text-destructive-ink rounded-md'
          aria-label={`Remove ${account.email} from this device`}
          onClick={() => onRemove(account.email)}
        >
          <XIcon />
        </Button>
      )}
    </li>
  );
}

export default function AuthKit08() {
  const [step, setStep] = useState<Step>('list');
  const [accounts, setAccounts] = useState(FIRST_ACCOUNTS);
  const [isManaging, setIsManaging] = useState(false);
  const [picked, setPicked] = useState(FIRST_ACCOUNTS[0]);
  const [draft, setDraft] = useState('');
  const [draftError, setDraftError] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const hasAccounts = accounts.length > 0;

  function pick(account: Account) {
    setPicked(account);
    setPassword('');
    setPasswordError(null);
    if (account.hasSession) {
      setStep('done');
      return;
    }
    setStep('password');
  }

  function remove(email: string) {
    const kept = accounts.filter((account) => account.email !== email);
    setAccounts(kept);
    if (kept.length === 0) {
      setIsManaging(false);
    }
  }

  function openList() {
    setStep('list');
  }

  function openAdd() {
    setDraft('');
    setDraftError(null);
    setIsManaging(false);
    setStep('add');
  }

  function changeDraft(text: string) {
    setDraft(text);
    setDraftError(null);
  }

  function addAccount(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = addProblemOf(draft, accounts);
    setDraftError(problem);
    if (problem !== null) {
      return;
    }
    setAccounts([...accounts, newAccountOf(draft)]);
    setStep('list');
  }

  function changePassword(text: string) {
    setPassword(text);
    setPasswordError(null);
  }

  function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (password === '') {
      setPasswordError('Enter your password');
      return;
    }
    setPasswordError(null);
    setAccounts(withSession(accounts, picked.email));
    setStep('done');
  }

  return (
    <AuthCard>
      <StepSwap stepKey={step}>
        {step === 'list' && (
          <>
            <AuthHead title='Choose an account'>
              Accounts used on this device.
            </AuthHead>
            {hasAccounts && (
              <ul className='-mx-2 flex flex-col gap-0.5'>
                {accounts.map((account) => (
                  <AccountRow
                    key={account.email}
                    account={account}
                    isManaging={isManaging}
                    onPick={pick}
                    onRemove={remove}
                  />
                ))}
              </ul>
            )}
            {!hasAccounts && (
              <p className='bg-foreground/[0.03] text-muted-foreground rounded-lg px-4 py-6 text-center text-[13px]'>
                No account is left on this device. Add one to continue.
              </p>
            )}
            <div className='flex flex-col gap-2'>
              <StepAction onAction={openAdd}>
                <UserRoundPlusIcon />
                Add an account
              </StepAction>
              {hasAccounts && (
                <StepAction isQuiet onAction={() => setIsManaging(!isManaging)}>
                  {manageLabelOf(isManaging)}
                </StepAction>
              )}
            </div>
          </>
        )}
        {step === 'password' && (
          <>
            <AuthHead title='Sign back in'>
              This account has no open session here.
            </AuthHead>
            <AccountChip name={picked.name} email={picked.email} />
            <form noValidate onSubmit={signIn} className='flex flex-col gap-4'>
              <PasswordField
                label='Password'
                value={password}
                error={passwordError}
                autoComplete='current-password'
                autoFocus
                onValueChange={changePassword}
              />
              <SubmitButton
                label='Sign in'
                workingLabel='Signing in'
                isWorking={false}
              />
              <StepAction isQuiet onAction={openList}>
                Choose another account
              </StepAction>
            </form>
            <PreviewNote text='This preview accepts any password.' />
          </>
        )}
        {step === 'add' && (
          <>
            <AuthHead title='Add an account'>
              It joins the list on this device only.
            </AuthHead>
            <form
              noValidate
              onSubmit={addAccount}
              className='flex flex-col gap-4'
            >
              <EmailField
                label='Email'
                value={draft}
                error={draftError}
                autoFocus
                onValueChange={changeDraft}
              />
              <SubmitButton
                label='Add account'
                workingLabel='Adding'
                isWorking={false}
              />
              <StepAction isQuiet onAction={openList}>
                Back to the list
              </StepAction>
            </form>
          </>
        )}
        {step === 'done' && (
          <DoneStep
            title='Halden is open'
            action='Switch account'
            onAction={openList}
          >
            You are working as{' '}
            <span className='text-foreground [overflow-wrap:anywhere]'>
              {picked.email}
            </span>
          </DoneStep>
        )}
      </StepSwap>
    </AuthCard>
  );
}
