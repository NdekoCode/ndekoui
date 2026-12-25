'use client';

import { useState } from 'react';

import { GlobeIcon, Trash2Icon } from '@/registry/ndeko/lib/icons';
import { SwapLabel } from '@/registry/ndeko/ui/auth-card';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { CopyButton } from '@/registry/ndeko/ui/copy-button';
import { EmptyState } from '@/registry/ndeko/ui/empty-state';

import type { Console } from './console';
import {
  VERIFY_HOST,
  WORK_MS,
  domainProblemOf,
  recordOf,
  type Domain,
} from './data';
import { Panel, PanelRow, RowMark, RowPanel } from './panel';
import { TextField, useDelay, useField, usePageFocus } from './parts';

function domainLineOf(domain: Domain) {
  if (domain.isVerified) {
    return 'People with this address can use single sign-on.';
  }
  if (domain.checks === 0) {
    return 'Add the record below where you manage the domain, then check it.';
  }
  return 'The last check did not find the record. It can take a few minutes to appear.';
}

function checkLabelOf(isChecking: boolean) {
  if (isChecking) {
    return 'Checking';
  }
  return 'Check the record';
}

type DomainsPageProps = {
  console: Console;
};

function AddDomainForm({ console }: DomainsPageProps) {
  const name = useField();
  const { focusProblem } = usePageFocus();

  function add(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = domainProblemOf(console.domains, name.value);
    if (problem !== null) {
      name.setError(problem);
      focusProblem();
      return;
    }
    console.addDomain(name.value);
    name.change('');
  }

  return (
    <Panel>
      <form
        noValidate
        onSubmit={add}
        className='flex flex-wrap items-start gap-3'
      >
        <div className='min-w-0 flex-1 basis-56'>
          <TextField
            label='Add a domain'
            placeholder='company.example'
            field={name}
          />
        </div>
        <div className='sm:pt-6.5'>
          <Button type='submit'>Add domain</Button>
        </div>
      </form>
    </Panel>
  );
}

function DomainBadge({ domain }: { domain: Domain }) {
  if (domain.isVerified) {
    return <Badge variant='success'>Verified</Badge>;
  }
  return <Badge variant='secondary'>Waiting</Badge>;
}

type DomainRowProps = {
  console: Console;
  domain: Domain;
};

function DomainRow({ console, domain }: DomainRowProps) {
  const [isChecking, setIsChecking] = useState(false);
  const record = recordOf(domain.id);

  useDelay(isChecking, WORK_MS, () => {
    setIsChecking(false);
    console.checkDomain(domain.id);
  });

  return (
    <PanelRow
      lead={
        <RowMark>
          <GlobeIcon className='size-4' />
        </RowMark>
      }
      title={domain.name}
      line={domainLineOf(domain)}
      badge={<DomainBadge domain={domain} />}
    >
      <Button
        variant='ghost'
        size='icon'
        aria-label={`Remove ${domain.name}`}
        onClick={() =>
          console.askAbout({ kind: 'remove-domain', id: domain.id })
        }
      >
        <Trash2Icon />
      </Button>
      {!domain.isVerified && (
        <div className='bg-foreground/[0.035] flex w-full flex-wrap items-center gap-x-6 gap-y-3 rounded-lg p-3 text-xs'>
          <div className='min-w-0'>
            <p className='text-muted-foreground'>TXT record name</p>
            <p className='font-medium break-all'>{VERIFY_HOST}</p>
          </div>
          <div className='min-w-0 flex-1 basis-44'>
            <p className='text-muted-foreground'>Value</p>
            <div className='flex items-center gap-1'>
              <p className='min-w-0 font-medium break-all'>{record}</p>
              <CopyButton text={record} label='Copy the value' />
            </div>
          </div>
          <Button
            variant='outline'
            disabled={isChecking}
            focusableWhenDisabled
            onClick={() => setIsChecking(true)}
          >
            <SwapLabel text={checkLabelOf(isChecking)} />
          </Button>
        </div>
      )}
    </PanelRow>
  );
}

export function DomainsPage({ console }: DomainsPageProps) {
  const { domains } = console;
  const isEmpty = domains.length === 0;

  return (
    <>
      <AddDomainForm console={console} />
      {isEmpty && (
        <EmptyState
          title='No domains yet'
          description='Add the domain in your work email to use single sign-on.'
          icon={<GlobeIcon />}
        />
      )}
      {!isEmpty && (
        <RowPanel label='Domains'>
          {domains.map((domain) => (
            <DomainRow key={domain.id} console={console} domain={domain} />
          ))}
        </RowPanel>
      )}
    </>
  );
}
