'use client';

import { useState } from 'react';

import { GlobeIcon, LogInIcon } from '@/registry/ndeko/lib/icons';
import { SubmitButton } from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { EmptyState } from '@/registry/ndeko/ui/empty-state';
import { Switch } from '@/registry/ndeko/ui/switch';

import type { Console } from './console';
import { WORK_MS, addressProblemOf, hasVerified } from './data';
import { Panel, PanelRow, RowMark, RowPanel } from './panel';
import {
  PreviewNote,
  TextField,
  useDelay,
  usePageFocus,
  type FieldState,
} from './parts';

function switchLineOf(isOn: boolean, isTested: boolean) {
  if (isOn) {
    return 'Members with a verified domain go through your provider.';
  }
  if (isTested) {
    return 'The connection works. You can turn it on.';
  }
  return 'Test the connection first.';
}

type SsoPageProps = {
  console: Console;
};

export function SsoPage({ console }: SsoPageProps) {
  const [error, setError] = useState<string | null>(null);
  const [isTesting, setIsTesting] = useState(false);
  const { focusProblem } = usePageFocus();
  const { ssoAddress, isSsoOn } = console;
  const isSame = ssoAddress === console.ssoTested;
  const isTested = ssoAddress !== '' && isSame;
  const isUsable = isSsoOn || isTested;
  const address: FieldState = {
    value: ssoAddress,
    error,
    change: changeAddress,
    setError,
  };

  useDelay(isTesting, WORK_MS, () => {
    setIsTesting(false);
    console.finishSsoTest();
  });

  function changeAddress(next: string) {
    console.setSsoAddress(next);
    setError(null);
  }

  function test(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isTesting) {
      return;
    }
    const problem = addressProblemOf(ssoAddress);
    setError(problem);
    if (problem !== null) {
      focusProblem();
      return;
    }
    setIsTesting(true);
  }

  function change(isOn: boolean) {
    if (isOn) {
      console.setSso(true);
      return;
    }
    console.askAbout({ kind: 'single-sign-on-off' });
  }

  if (!hasVerified(console.domains)) {
    return (
      <EmptyState
        title='Verify a domain first'
        description='Single sign-on needs to know which addresses belong to you.'
        icon={<GlobeIcon />}
      >
        <Button onClick={() => console.goTo('domains')}>Go to domains</Button>
      </EmptyState>
    );
  }

  return (
    <>
      <Panel>
        <form noValidate onSubmit={test} className='flex flex-col gap-4'>
          <TextField
            label='Sign-in address of your provider'
            type='url'
            placeholder='https://login.company.example'
            field={address}
            readOnly={isTesting || isSsoOn}
          />
          <PreviewNote text='Any address that starts with https:// passes the test in this preview.' />
          <div className='flex justify-end'>
            <SubmitButton
              label='Test the connection'
              workingLabel='Testing'
              isWorking={isTesting}
              disabled={isSsoOn}
              className='w-auto'
            />
          </div>
        </form>
      </Panel>
      <RowPanel label='Single sign-on state'>
        <PanelRow
          lead={
            <RowMark>
              <LogInIcon className='size-4' />
            </RowMark>
          }
          title='Single sign-on'
          line={switchLineOf(isSsoOn, isTested)}
        >
          <Switch
            aria-label='Single sign-on'
            checked={isSsoOn}
            disabled={!isUsable}
            onCheckedChange={change}
          />
        </PanelRow>
      </RowPanel>
    </>
  );
}
