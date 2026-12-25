'use client';

import { useState } from 'react';

import { XIcon } from '@/registry/ndeko/lib/icons';
import { countOf } from '@/registry/ndeko/lib/words';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import { CopyButton } from '@/registry/ndeko/ui/copy-button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/registry/ndeko/ui/dialog';
import { Input } from '@/registry/ndeko/ui/input';
import { Switch } from '@/registry/ndeko/ui/switch';

import {
  emailProblemOf,
  invite,
  linkOf,
  openMeetingOf,
  setLink,
  uninvite,
} from './model';
import type { Store } from './store';

type InviteFormProps = {
  store: Store;
  guests: readonly string[];
};

function InviteForm({ store, guests }: InviteFormProps) {
  const { act } = store;
  const [email, setEmail] = useState('');
  const [problem, setProblem] = useState<string | null>(null);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const found = emailProblemOf(email, guests);
    setProblem(found);
    if (!found) {
      act((recorder) => invite(recorder, email));
      setEmail('');
    }
  }

  function change(text: string) {
    setEmail(text);
    setProblem(null);
  }

  return (
    <form onSubmit={submit} noValidate className='flex flex-col gap-1.5'>
      <div className='flex flex-col gap-2 sm:flex-row'>
        <Input
          type='email'
          aria-label='Email address'
          aria-invalid={problem !== null}
          placeholder='name@company.example'
          className='min-w-0 sm:flex-1'
          value={email}
          onValueChange={change}
        />
        <Button type='submit'>Give access</Button>
      </div>
      {problem && (
        <p role='alert' className='text-destructive-ink text-xs'>
          {problem}
        </p>
      )}
    </form>
  );
}

type GuestRowProps = {
  store: Store;
  email: string;
};

function GuestRow({ store, email }: GuestRowProps) {
  const { act } = store;

  return (
    <li className='flex h-9 items-center gap-2.5 transition-opacity duration-150 starting:opacity-0'>
      <Avatar seed={email} className='size-6' />
      <span className='min-w-0 flex-1 truncate text-[13px]'>{email}</span>
      <Button
        variant='ghost'
        size='icon-sm'
        aria-label={`Remove the access of ${email}`}
        onClick={() => act((recorder) => uninvite(recorder, email))}
      >
        <XIcon />
      </Button>
    </li>
  );
}

export function ShareDialog({ store }: { store: Store }) {
  const { recorder, act } = store;
  const meeting = openMeetingOf(recorder);
  if (!meeting) {
    return null;
  }
  const { guests, isLinkOn } = meeting;
  const people = countOf(guests.length, 'person', 'people');
  const link = linkOf(meeting);

  function changeOpen(isSharing: boolean) {
    act((current) => ({ ...current, isSharing }));
  }

  return (
    <Dialog open={recorder.isSharing} onOpenChange={changeOpen}>
      <DialogContent className='sm:max-w-md'>
        <div className='flex flex-col gap-5'>
          <DialogHeader>
            <DialogTitle>Share this meeting</DialogTitle>
            <DialogDescription>
              People you add can read the transcript, the summary and the
              actions.
            </DialogDescription>
          </DialogHeader>
          <InviteForm store={store} guests={guests} />
          {guests.length > 0 && (
            <section className='flex flex-col gap-1'>
              <h3 className='text-muted-foreground text-xs font-medium'>
                {people} with access
              </h3>
              <ul className='flex max-h-40 flex-col overflow-y-auto'>
                {guests.map((email) => (
                  <GuestRow key={email} store={store} email={email} />
                ))}
              </ul>
            </section>
          )}
          <div className='bg-foreground/[0.04] flex flex-col gap-3 rounded-xl p-3'>
            <label className='flex cursor-pointer items-center justify-between gap-3'>
              <span className='flex flex-col'>
                <span className='text-[13px] font-medium'>
                  Anyone with the link
                </span>
                <span className='text-muted-foreground text-xs'>
                  They can read, but not change anything.
                </span>
              </span>
              <Switch
                checked={isLinkOn}
                aria-label='Anyone with the link can read'
                onCheckedChange={(isOn) =>
                  act((current) => setLink(current, isOn))
                }
              />
            </label>
            {isLinkOn && (
              <div className='flex items-center gap-2 transition-opacity duration-150 starting:opacity-0'>
                <span className='bg-background text-muted-foreground min-w-0 flex-1 truncate rounded-md px-2.5 py-1.5 text-xs'>
                  {link}
                </span>
                <CopyButton text={link} label='Copy the link' />
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
