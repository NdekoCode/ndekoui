'use client';

import { useId, useState } from 'react';

import {
  ArrowLeftRightIcon,
  BoxIcon,
  CheckIcon,
  ChevronsUpDownIcon,
} from '@/registry/ndeko/lib/icons';
import { FOCUS_RING } from '@/registry/ndeko/lib/recipes';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  AuthCard,
  AuthHead,
  AuthMark,
  StepSwap,
  SubmitButton,
} from '@/registry/ndeko/ui/auth-card';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { CompanyMark } from '@/registry/ndeko/ui/company-mark';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';
import { Label } from '@/registry/ndeko/ui/label';
import { StatusOrb } from '@/registry/ndeko/ui/status-orb';
import { Switch } from '@/registry/ndeko/ui/switch';

import { DoneStep } from './_parts/done-step';
import { StepAction } from './_parts/step-action';
import { useAfter } from './_parts/timing';

const WORK_MS = 1000;

const APP = 'Tidewater Reports';

const ACCOUNTS = ['mireille@fernhollow.example', 'mireille@postbox.example'];

const ACCOUNT_TRIGGER =
  'bg-foreground/[0.03] hover:bg-foreground/[0.06] flex w-full items-center gap-3 rounded-lg px-3 py-2 text-start transition-colors duration-150';

type Scope = {
  title: string;
  detail: string;
  isRequired: boolean;
};

const SCOPES: Scope[] = [
  {
    title: 'Read your name and email',
    detail: 'To show who made a report',
    isRequired: true,
  },
  {
    title: 'Read your projects',
    detail: 'Titles, dates and the people in them',
    isRequired: true,
  },
  {
    title: 'Read your files',
    detail: 'Only in the projects above',
    isRequired: false,
  },
  {
    title: 'Post comments as you',
    detail: 'A small label shows they come from the app',
    isRequired: false,
  },
];

const FIRST_CHOICES = [true, true, true, false];

type Step = 'consent' | 'allowed' | 'refused';

function grantedLineOf(choices: boolean[]) {
  const count = choices.filter(Boolean).length;
  return `${APP} has ${count} of the ${SCOPES.length} permissions it asked for.`;
}

type ScopeRowProps = {
  scope: Scope;
  isOn: boolean;
  onChange: (isOn: boolean) => void;
};

function ScopeRow({ scope, isOn, onChange }: ScopeRowProps) {
  const switchId = useId();
  const { title, detail, isRequired } = scope;

  return (
    <li className='flex items-start gap-3 px-3 py-3'>
      <div className='flex min-w-0 flex-1 flex-col'>
        {isRequired && <span className='text-[13px] font-medium'>{title}</span>}
        {!isRequired && (
          <Label htmlFor={switchId} className='text-[13px] font-medium'>
            {title}
          </Label>
        )}
        <span className='text-muted-foreground text-xs text-pretty'>
          {detail}
        </span>
      </div>
      {isRequired && (
        <span className='text-muted-foreground flex shrink-0 items-center gap-1 pt-0.5 text-xs'>
          <CheckIcon className='size-3.5' />
          Needed
        </span>
      )}
      {!isRequired && (
        <Switch
          id={switchId}
          checked={isOn}
          onCheckedChange={(next) => onChange(next)}
        />
      )}
    </li>
  );
}

type AccountMenuProps = {
  account: string;
  onChange: (account: string) => void;
};

function AccountMenu({ account, onChange }: AccountMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={cn(ACCOUNT_TRIGGER, FOCUS_RING)}>
        <Avatar seed={account} className='size-7' />
        <span className='flex min-w-0 flex-1 flex-col'>
          <span className='text-muted-foreground text-xs'>Sharing from</span>
          <span className='truncate text-[13px] font-medium'>{account}</span>
        </span>
        <ChevronsUpDownIcon className='text-muted-foreground size-3.5 shrink-0' />
      </DropdownMenuTrigger>
      <DropdownMenuContent className='w-(--anchor-width)'>
        <DropdownMenuRadioGroup
          value={account}
          onValueChange={(next: string) => onChange(next)}
        >
          {ACCOUNTS.map((option) => (
            <DropdownMenuRadioItem key={option} value={option} closeOnClick>
              <span className='truncate'>{option}</span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function AuthKit18() {
  const [step, setStep] = useState<Step>('consent');
  const [isWorking, setIsWorking] = useState(false);
  const [account, setAccount] = useState(ACCOUNTS[0]);
  const [choices, setChoices] = useState(FIRST_CHOICES);

  useAfter(isWorking, WORK_MS, () => {
    setIsWorking(false);
    setStep('allowed');
  });

  function changeScope(index: number, isOn: boolean) {
    const next = [...choices];
    next[index] = isOn;
    setChoices(next);
  }

  function allow(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsWorking(true);
  }

  function startOver() {
    setChoices(FIRST_CHOICES);
    setStep('consent');
  }

  return (
    <AuthCard>
      <StepSwap stepKey={step}>
        {step === 'consent' && (
          <>
            <AuthHead
              mark={
                <span aria-hidden='true' className='flex items-center gap-3'>
                  <CompanyMark seed={APP} size='lg' />
                  <ArrowLeftRightIcon className='text-muted-foreground size-4' />
                  <AuthMark>
                    <BoxIcon />
                  </AuthMark>
                </span>
              }
              title={`${APP} wants to use your Halden account`}
            >
              Made by Tidewater, outside Halden.
            </AuthHead>
            <AccountMenu account={account} onChange={setAccount} />
            <ul
              aria-label='Permissions'
              className='hairline-ring ring-border divide-border divide-y rounded-lg'
            >
              {SCOPES.map((scope, index) => (
                <ScopeRow
                  key={scope.title}
                  scope={scope}
                  isOn={choices[index]}
                  onChange={(isOn) => changeScope(index, isOn)}
                />
              ))}
            </ul>
            <form onSubmit={allow} className='flex flex-col gap-2'>
              <SubmitButton
                label='Allow access'
                workingLabel='Connecting'
                isWorking={isWorking}
              />
              <StepAction
                isQuiet
                disabled={isWorking}
                onAction={() => setStep('refused')}
              >
                Refuse
              </StepAction>
            </form>
            <p className='text-muted-foreground text-center text-xs text-pretty'>
              It never sees your password. You can take access back in Settings,
              Connected apps.
            </p>
          </>
        )}
        {step === 'allowed' && (
          <DoneStep
            title='Access allowed'
            action='Take the access back'
            onAction={startOver}
          >
            {grantedLineOf(choices)}
          </DoneStep>
        )}
        {step === 'refused' && (
          <>
            <div role='status'>
              <AuthHead
                mark={<StatusOrb tone='neutral' />}
                title='Nothing was shared'
              >
                {APP} was told that you refused.
              </AuthHead>
            </div>
            <StepAction onAction={startOver}>
              Look at the request again
            </StepAction>
          </>
        )}
      </StepSwap>
    </AuthCard>
  );
}
