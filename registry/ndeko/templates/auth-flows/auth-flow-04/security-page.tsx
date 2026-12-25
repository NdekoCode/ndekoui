'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import {
  ClockIcon,
  LockIcon,
  MailIcon,
  ShieldCheckIcon,
} from '@/registry/ndeko/lib/icons';
import { SubmitButton } from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { Fold } from '@/registry/ndeko/ui/chat-motion';
import { Switch } from '@/registry/ndeko/ui/switch';

import { ChoiceSelect } from './choice-select';
import type { Console } from './console';
import { PREVIEW_PASSWORD, SESSION_LENGTHS, WORK_MS } from './data';
import { Panel, PanelRow, RowMark, RowPanel } from './panel';
import { PreviewNote, useDelay, useField, usePageFocus } from './parts';
import { PasswordField, RuleList } from './password-field';
import { passwordProblemOf } from './rules';

function currentProblemOf(password: string) {
  if (password === '') {
    return 'Enter your current password';
  }
  if (password !== PREVIEW_PASSWORD) {
    return 'This is not your current password';
  }
  return null;
}

function twoStepLineOf(isOn: boolean) {
  if (isOn) {
    return 'New devices also need a code from your phone.';
  }
  return 'Only your password protects this account.';
}

type PasswordFormProps = {
  console: Console;
  onClose: () => void;
};

function PasswordForm({ console, onClose }: PasswordFormProps) {
  const [isSaving, setIsSaving] = useState(false);
  const current = useField();
  const next = useField();
  const { focusProblem } = usePageFocus();

  useDelay(isSaving, WORK_MS, () => {
    setIsSaving(false);
    console.changePassword();
    toast.success('Password changed');
    onClose();
  });

  function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) {
      return;
    }
    const currentProblem = currentProblemOf(current.value);
    const nextProblem = passwordProblemOf(next.value);
    current.setError(currentProblem);
    next.setError(nextProblem);
    if (currentProblem || nextProblem) {
      focusProblem();
      return;
    }
    setIsSaving(true);
  }

  return (
    <form noValidate onSubmit={save} className='flex flex-col gap-4'>
      <PasswordField
        label='Current password'
        field={current}
        readOnly={isSaving}
        takesFocus
      />
      <PreviewNote
        text='The current password in this preview is'
        secret={PREVIEW_PASSWORD}
      />
      <PasswordField
        label='New password'
        autoComplete='new-password'
        field={next}
        readOnly={isSaving}
      />
      <RuleList password={next.value} />
      <div className='flex flex-wrap justify-end gap-2'>
        <Button
          type='button'
          variant='ghost'
          size='lg'
          disabled={isSaving}
          onClick={onClose}
        >
          Keep the old one
        </Button>
        <SubmitButton
          label='Change password'
          workingLabel='Changing'
          isWorking={isSaving}
          className='w-auto'
        />
      </div>
    </form>
  );
}

type SecurityPageProps = {
  console: Console;
};

export function SecurityPage({ console }: SecurityPageProps) {
  const [isChanging, setIsChanging] = useState(false);
  const { focusTitle } = usePageFocus();

  function changeTwoStep(isOn: boolean) {
    if (isOn) {
      console.setTwoStep(true);
      return;
    }
    console.askAbout({ kind: 'two-step-off' });
  }

  function closeForm() {
    setIsChanging(false);
    focusTitle();
  }

  return (
    <>
      <RowPanel label='Security settings'>
        <PanelRow
          lead={
            <RowMark>
              <LockIcon className='size-4' />
            </RowMark>
          }
          title='Password'
          line='At least ten characters.'
        >
          <Button
            variant='outline'
            disabled={isChanging}
            onClick={() => setIsChanging(true)}
          >
            Change password
          </Button>
        </PanelRow>
        <PanelRow
          lead={
            <RowMark>
              <ShieldCheckIcon className='size-4' />
            </RowMark>
          }
          title='Two-step sign-in'
          line={twoStepLineOf(console.isTwoStep)}
        >
          <Switch
            aria-label='Two-step sign-in'
            checked={console.isTwoStep}
            onCheckedChange={changeTwoStep}
          />
        </PanelRow>
        <PanelRow
          lead={
            <RowMark>
              <MailIcon className='size-4' />
            </RowMark>
          }
          title='Sign-in emails'
          line='We write to you when a new device signs in.'
        >
          <Switch
            aria-label='Sign-in emails'
            checked={console.hasAlerts}
            onCheckedChange={console.setAlerts}
          />
        </PanelRow>
        <PanelRow
          lead={
            <RowMark>
              <ClockIcon className='size-4' />
            </RowMark>
          }
          title='Stay signed in for'
          line='After that, each device asks again.'
        >
          <div className='w-36 shrink-0'>
            <ChoiceSelect
              label='Stay signed in for'
              options={SESSION_LENGTHS}
              value={console.sessionLength}
              onChange={console.setSessionLength}
            />
          </div>
        </PanelRow>
      </RowPanel>
      <Fold open={isChanging}>
        {isChanging && (
          <Panel>
            <PasswordForm console={console} onClose={closeForm} />
          </Panel>
        )}
      </Fold>
    </>
  );
}
