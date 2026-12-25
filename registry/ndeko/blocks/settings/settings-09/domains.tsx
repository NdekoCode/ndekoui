'use client';

import { GlobeIcon, PlusIcon, XIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { ErrorPresence } from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';

import {
  addDomain,
  CARD,
  changeDomain,
  removeDomain,
  type OrganizationProps,
} from './model';

type DomainRowProps = {
  domain: string;
  onRemove: () => void;
};

function DomainRow({ domain, onRemove }: DomainRowProps) {
  return (
    <li className='bg-foreground/[0.03] flex items-center gap-2.5 rounded-lg py-1.5 pr-1.5 pl-3 transition-[opacity,translate] duration-200 motion-reduce:transition-none starting:translate-y-1 starting:opacity-0'>
      <GlobeIcon className='text-muted-foreground size-4 shrink-0' />
      <span className='min-w-0 flex-1 truncate text-[13px] font-medium'>
        {domain}
      </span>
      <Button
        variant='ghost'
        size='icon-sm'
        aria-label={`Remove ${domain}`}
        onClick={onRemove}
      >
        <XIcon />
      </Button>
    </li>
  );
}

export function Domains({ organization, setOrganization }: OrganizationProps) {
  const { domains, domain, domainError } = organization;
  const isClosed = domains.length === 0;

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setOrganization(addDomain);
  }

  return (
    <section className={cn(CARD, 'flex flex-col gap-4 p-5')}>
      <div>
        <h2 className='text-sm font-medium'>Open door</h2>
        <p className='text-muted-foreground text-xs'>
          People with an email at these domains join without an invitation.
        </p>
      </div>
      {isClosed && (
        <p className='text-muted-foreground text-[13px]'>
          The door is closed. Everyone needs an invitation.
        </p>
      )}
      {!isClosed && (
        <ul className='flex flex-col gap-1.5'>
          {domains.map((known) => (
            <DomainRow
              key={known}
              domain={known}
              onRemove={() =>
                setOrganization((now) => removeDomain(now, known))
              }
            />
          ))}
        </ul>
      )}
      <form noValidate onSubmit={submit} className='flex items-start gap-2'>
        <Field invalid={domainError !== null} className='min-w-0 flex-1 gap-0'>
          <FieldLabel className='sr-only'>Domain</FieldLabel>
          <Input
            value={domain}
            placeholder='studio.example'
            autoComplete='off'
            spellCheck={false}
            onValueChange={(text) =>
              setOrganization((now) => changeDomain(now, text))
            }
          />
          <ErrorPresence error={domainError} />
        </Field>
        <Button type='submit' variant='outline'>
          <PlusIcon />
          Add domain
        </Button>
      </form>
    </section>
  );
}
