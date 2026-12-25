'use client';

import { useState } from 'react';

import { KeyIcon, PlusIcon } from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import { CopyButton } from '@/registry/ndeko/ui/copy-button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/registry/ndeko/ui/dialog';
import { EmptyState } from '@/registry/ndeko/ui/empty-state';

import { ChoiceSelect } from './choice-select';
import type { Console } from './console';
import { KEY_SCOPES, secretOf, tailOf } from './data';
import { PanelRow, RowMark, RowPanel } from './panel';
import { TextField, useField, usePageFocus } from './parts';
import { requiredProblemOf } from './rules';

type NewSecretProps = {
  secret: string;
  onClose: () => void;
};

function NewSecret({ secret, onClose }: NewSecretProps) {
  return (
    <>
      <DialogHeader>
        <DialogTitle>Copy your key now</DialogTitle>
        <DialogDescription>
          It is shown once. If you lose it, revoke it and create another.
        </DialogDescription>
      </DialogHeader>
      <div
        role='status'
        className='bg-foreground/[0.04] flex items-center gap-2 rounded-lg py-1.5 pr-2 pl-3'
      >
        <span className='min-w-0 flex-1 text-[13px] font-medium break-all'>
          {secret}
        </span>
        <CopyButton text={secret} label='Copy the key' />
      </div>
      <Button size='lg' className='w-full' onClick={onClose}>
        I saved the key
      </Button>
    </>
  );
}

type KeyFormProps = {
  console: Console;
  onClose: () => void;
};

function KeyForm({ console, onClose }: KeyFormProps) {
  const [scope, setScope] = useState(KEY_SCOPES[0]);
  const [secret, setSecret] = useState<string | null>(null);
  const name = useField();
  const { focusProblem } = usePageFocus();

  function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = requiredProblemOf(name.value, 'Name the key');
    if (problem !== null) {
      name.setError(problem);
      focusProblem();
      return;
    }
    const id = console.createKey(name.value.trim(), scope);
    setSecret(secretOf(id));
  }

  if (secret !== null) {
    return <NewSecret secret={secret} onClose={onClose} />;
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Create an API key</DialogTitle>
        <DialogDescription>
          Name it after the tool that will use it.
        </DialogDescription>
      </DialogHeader>
      <form
        data-auth-page='true'
        noValidate
        onSubmit={create}
        className='flex flex-col gap-4'
      >
        <TextField label='Name' placeholder='Label printer' field={name} />
        <ChoiceSelect
          label='What the key can do'
          options={KEY_SCOPES}
          value={scope}
          onChange={setScope}
        />
        <Button type='submit' size='lg' className='w-full'>
          Create key
        </Button>
      </form>
    </>
  );
}

type KeysPageProps = {
  console: Console;
};

export function KeysPage({ console }: KeysPageProps) {
  const [isCreating, setIsCreating] = useState(false);
  const { keys } = console;
  const isEmpty = keys.length === 0;

  return (
    <>
      <div className='flex justify-end'>
        <Button onClick={() => setIsCreating(true)}>
          <PlusIcon />
          Create a key
        </Button>
      </div>
      {isEmpty && (
        <EmptyState
          title='No keys'
          description='Create one when a tool needs to read or write your data.'
          icon={<KeyIcon />}
        />
      )}
      {!isEmpty && (
        <RowPanel label='API keys'>
          {keys.map((apiKey) => (
            <PanelRow
              key={apiKey.id}
              lead={
                <RowMark>
                  <KeyIcon className='size-4' />
                </RowMark>
              }
              title={apiKey.name}
              line={`${apiKey.scope}, ${tailOf(apiKey.id)}. ${apiKey.created}`}
            >
              <Button
                variant='outline'
                aria-label={`Revoke ${apiKey.name}`}
                onClick={() =>
                  console.askAbout({ kind: 'revoke-key', id: apiKey.id })
                }
              >
                Revoke
              </Button>
            </PanelRow>
          ))}
        </RowPanel>
      )}
      <Dialog open={isCreating} onOpenChange={(open) => setIsCreating(open)}>
        <DialogContent className='max-w-sm'>
          <KeyForm console={console} onClose={() => setIsCreating(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}
