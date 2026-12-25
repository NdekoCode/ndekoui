'use client';

import { useEffect, useState } from 'react';

import { useTimeouts } from '@/registry/ndeko/hooks/use-timeouts';
import { CheckIcon, LoaderCircleIcon, XIcon } from '@/registry/ndeko/lib/icons';
import {
  AuthCard,
  AuthHead,
  ErrorPresence,
  StepSwap,
  SubmitButton,
} from '@/registry/ndeko/ui/auth-card';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import { Swap } from '@/registry/ndeko/ui/chat-motion';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';

import { PicturePicker } from './_parts/account-picture';

const CHECK_MS = 500;

const SAVE_MS = 1100;

const MIN_USERNAME = 3;

const MAX_USERNAME = 20;

const TAKEN = ['ines', 'admin', 'halden'];

type NameCheck = 'empty' | 'short' | 'checking' | 'free' | 'taken';

type Phase = 'editing' | 'saving' | 'saved';

const CHECK_TONE: Record<NameCheck, string> = {
  empty: 'text-muted-foreground text-xs',
  short: 'text-muted-foreground text-xs',
  checking: 'text-muted-foreground text-xs',
  free: 'text-success-foreground text-xs',
  taken: 'text-destructive-ink text-xs',
};

const CHECK_GLYPH: Partial<Record<NameCheck, React.ReactNode>> = {
  checking: (
    <LoaderCircleIcon className='text-muted-foreground size-4 animate-spin' />
  ),
  free: <CheckIcon className='text-success-foreground size-4' />,
  taken: <XIcon className='text-destructive-ink size-4' />,
};

function checkOf(username: string, checkedUsername: string): NameCheck {
  if (username === '') {
    return 'empty';
  }
  if (username.length < MIN_USERNAME) {
    return 'short';
  }
  if (username !== checkedUsername) {
    return 'checking';
  }
  if (TAKEN.includes(username)) {
    return 'taken';
  }
  return 'free';
}

function lineOf(check: NameCheck, username: string) {
  switch (check) {
    case 'empty':
      return 'People mention you with it. You can change it later.';
    case 'short':
      return `At least ${MIN_USERNAME} characters`;
    case 'checking':
      return 'Checking';
    case 'free':
      return `@${username} is yours`;
    case 'taken':
      return `@${username} belongs to someone else`;
  }
}

function glyphKeyOf(check: NameCheck) {
  const hasGlyph = check in CHECK_GLYPH;
  if (hasGlyph) {
    return check;
  }
  return 'none';
}

function usernameOf(text: string) {
  const lower = text.toLowerCase();
  const allowed = lower.replace(/[^a-z0-9_]/g, '');
  return allowed.slice(0, MAX_USERNAME);
}

function nameProblemOf(name: string) {
  if (name.trim() === '') {
    return 'Tell people what to call you';
  }
  return null;
}

type SavedProfileProps = {
  picture: string | null;
  shownName: string;
  username: string;
  onEdit: () => void;
};

function SavedProfile({
  picture,
  shownName,
  username,
  onEdit,
}: SavedProfileProps) {
  return (
    <>
      <div
        role='status'
        className='flex flex-col items-center gap-3 text-center'
      >
        {picture && (
          // eslint-disable-next-line @next/next/no-img-element -- registry items land in any React app, where next/image may not exist
          <img
            src={picture}
            alt=''
            className='size-20 rounded-full object-cover'
          />
        )}
        {!picture && <Avatar seed={shownName} className='size-20' />}
        <div className='flex min-w-0 flex-col gap-0.5'>
          <h2 className='text-lg font-semibold text-balance'>{shownName}</h2>
          <p className='text-muted-foreground text-[13px]'>@{username}</p>
        </div>
      </div>
      <Button variant='outline' size='lg' className='w-full' onClick={onEdit}>
        Edit the profile
      </Button>
    </>
  );
}

export default function AuthKit45() {
  const [picture, setPicture] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);
  const [username, setUsername] = useState('');
  const [checkedUsername, setCheckedUsername] = useState('');
  const [phase, setPhase] = useState<Phase>('editing');
  const { schedule } = useTimeouts();
  const check = checkOf(username, checkedUsername);
  const isFree = check === 'free';
  const shownName = name.trim() || 'New person';

  useEffect(() => {
    const timer = setTimeout(() => setCheckedUsername(username), CHECK_MS);
    return () => clearTimeout(timer);
  }, [username]);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = nameProblemOf(name);
    setNameError(problem);
    const isReady = isFree && phase === 'editing';
    if (problem || !isReady) {
      return;
    }
    setPhase('saving');
    schedule(() => setPhase('saved'), SAVE_MS);
  }

  function changeName(value: string) {
    setName(value);
    setNameError(null);
  }

  function edit() {
    setPicture(null);
    setPhase('editing');
  }

  if (phase === 'saved') {
    return (
      <AuthCard>
        <StepSwap stepKey='saved'>
          <SavedProfile
            picture={picture}
            shownName={shownName}
            username={username}
            onEdit={edit}
          />
        </StepSwap>
      </AuthCard>
    );
  }

  return (
    <AuthCard>
      <StepSwap stepKey='form'>
        <AuthHead title='Complete your profile'>
          This is how colleagues recognise you.
        </AuthHead>
        <form noValidate onSubmit={submit} className='flex flex-col gap-5'>
          <PicturePicker
            shape='round'
            label='Your picture'
            onPicture={setPicture}
            fallback={<Avatar seed={shownName} className='size-full' />}
          />
          <Field invalid={nameError !== null} className='gap-0'>
            <FieldLabel className='mb-1.5'>Display name</FieldLabel>
            <Input
              autoComplete='name'
              placeholder='Ines Valcourt'
              value={name}
              onValueChange={changeName}
            />
            <ErrorPresence error={nameError} />
          </Field>
          <Field invalid={check === 'taken'} className='gap-1.5'>
            <FieldLabel>Username</FieldLabel>
            <div className='relative'>
              <span className='text-muted-foreground pointer-events-none absolute inset-y-0 start-2.5 flex items-center text-base md:text-[13px]'>
                @
              </span>
              <Input
                autoComplete='username'
                autoCapitalize='none'
                spellCheck={false}
                placeholder='ines_v'
                value={username}
                onValueChange={(value) => setUsername(usernameOf(value))}
                className='ps-8 pe-9 md:ps-7'
              />
              <span className='absolute inset-y-0 end-2.5 flex items-center'>
                <Swap swapKey={glyphKeyOf(check)}>{CHECK_GLYPH[check]}</Swap>
              </span>
            </div>
            <p aria-live='polite' className={CHECK_TONE[check]}>
              {lineOf(check, username)}
            </p>
          </Field>
          <SubmitButton
            label='Save and continue'
            workingLabel='Saving'
            isWorking={phase === 'saving'}
            disabled={!isFree}
          />
        </form>
      </StepSwap>
    </AuthCard>
  );
}
