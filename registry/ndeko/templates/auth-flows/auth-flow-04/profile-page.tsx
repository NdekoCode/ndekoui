'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { SubmitButton } from '@/registry/ndeko/ui/auth-card';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';

import type { Console } from './console';
import { WORK_MS, type Profile } from './data';
import { Panel } from './panel';
import { TextField, useDelay, useField, usePageFocus } from './parts';
import { emailProblemOf, requiredProblemOf } from './rules';

function isSameProfile(first: Profile, second: Profile) {
  const hasSameName = first.name === second.name;
  const hasSameEmail = first.email === second.email;
  const hasSameTitle = first.title === second.title;
  return hasSameName && hasSameEmail && hasSameTitle;
}

type ProfilePageProps = {
  console: Console;
};

export function ProfilePage({ console }: ProfilePageProps) {
  const { profile } = console;
  const [isSaving, setIsSaving] = useState(false);
  const name = useField(profile.name);
  const email = useField(profile.email);
  const title = useField(profile.title);
  const { focusProblem } = usePageFocus();
  const draft: Profile = {
    name: name.value.trim(),
    email: email.value.trim(),
    title: title.value.trim(),
  };
  const isUnchanged = isSameProfile(draft, profile);

  useDelay(isSaving, WORK_MS, () => {
    setIsSaving(false);
    console.saveProfile(draft);
    toast.success('Profile saved');
  });

  function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving || isUnchanged) {
      return;
    }
    const nameProblem = requiredProblemOf(name.value, 'Enter your name');
    const emailProblem = emailProblemOf(email.value);
    name.setError(nameProblem);
    email.setError(emailProblem);
    if (nameProblem || emailProblem) {
      focusProblem();
      return;
    }
    setIsSaving(true);
  }

  function discard() {
    name.change(profile.name);
    email.change(profile.email);
    title.change(profile.title);
  }

  return (
    <Panel>
      <form noValidate onSubmit={save} className='flex flex-col gap-5'>
        <div className='flex items-center gap-4'>
          <Avatar seed={draft.name} className='size-14' />
          <p className='text-muted-foreground text-[13px] text-pretty'>
            Your picture is drawn from your name.
          </p>
        </div>
        <div className='grid gap-4 sm:grid-cols-2'>
          <TextField
            label='Name'
            autoComplete='name'
            field={name}
            readOnly={isSaving}
          />
          <TextField
            label='Job title'
            autoComplete='organization-title'
            field={title}
            readOnly={isSaving}
          />
        </div>
        <TextField
          label='Email'
          type='email'
          autoComplete='email'
          hint='You sign in with this address.'
          field={email}
          readOnly={isSaving}
        />
        <div className='flex flex-wrap justify-end gap-2'>
          <Button
            type='button'
            variant='ghost'
            size='lg'
            disabled={isUnchanged || isSaving}
            focusableWhenDisabled
            onClick={discard}
          >
            Discard
          </Button>
          <SubmitButton
            label='Save changes'
            workingLabel='Saving'
            isWorking={isSaving}
            disabled={isUnchanged}
            className='w-auto'
          />
        </div>
      </form>
    </Panel>
  );
}
