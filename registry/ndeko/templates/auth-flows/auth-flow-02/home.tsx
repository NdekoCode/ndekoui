'use client';

import {
  KeyIcon,
  LogOutIcon,
  PlusIcon,
  Trash2Icon,
} from '@/registry/ndeko/lib/icons';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import { EmptyState } from '@/registry/ndeko/ui/empty-state';

import { passkeyLineOf } from './data';
import { StepTitle } from './parts';
import type { Session } from './session';

const ROW =
  'flex items-center gap-3 py-2.5 transition-[opacity,translate] duration-200 ease-(--ease-out-strong) starting:translate-y-1.5 starting:opacity-0 motion-reduce:starting:translate-y-0';

type HomeStepProps = {
  session: Session;
};

export function HomeStep({ session }: HomeStepProps) {
  const { passkeys, promptError } = session;
  const name = session.name.value;
  const isEmpty = passkeys.length === 0;

  return (
    <>
      <span className='mx-auto'>
        <Avatar seed={name} className='size-14' />
      </span>
      <StepTitle title={name} takesFocus className='items-center text-center'>
        <span aria-live='polite'>{passkeyLineOf(passkeys.length)}</span>
      </StepTitle>
      {promptError && (
        <p
          role='alert'
          className='bg-destructive/10 text-destructive-ink rounded-lg px-3 py-2 text-[13px]'
        >
          {promptError}
        </p>
      )}
      {isEmpty && (
        <EmptyState
          title='No passkeys yet'
          description='Add one to sign in without typing.'
        />
      )}
      {!isEmpty && (
        <ul aria-label='Passkeys' className='hairline-divide-y divide-border'>
          {passkeys.map((passkey) => (
            <li key={passkey.id} className={ROW}>
              <span
                aria-hidden='true'
                className='keycap-3d text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-lg'
              >
                <KeyIcon className='size-4' />
              </span>
              <div className='min-w-0 flex-1'>
                <p className='truncate text-[13px] font-medium'>
                  {passkey.device}
                </p>
                <p className='text-muted-foreground text-xs'>{passkey.added}</p>
              </div>
              <Button
                variant='ghost'
                size='icon'
                aria-label={`Remove ${passkey.device}`}
                onClick={() => session.removePasskey(passkey.id)}
              >
                <Trash2Icon />
              </Button>
            </li>
          ))}
        </ul>
      )}
      <div className='flex flex-col gap-2'>
        <Button size='lg' className='w-full' onClick={session.openPrompt}>
          <PlusIcon />
          Add a passkey
        </Button>
        <Button
          variant='ghost'
          size='lg'
          className='w-full'
          onClick={() => session.goTo('start')}
        >
          <LogOutIcon />
          Sign out
        </Button>
      </div>
    </>
  );
}
